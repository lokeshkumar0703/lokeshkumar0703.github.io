import dns from 'node:dns/promises';
import net from 'node:net';
import tls from 'node:tls';
import { classifySmtpError, createGmailMailer } from './mailer.js';

function probeTcpAndStarttls({ host, port, secure, timeoutMs = 8000 }) {
  return new Promise((resolve) => {
    const result = {
      tcpConnected: false,
      banner: '',
      tlsNegotiated: false,
      tlsProtocol: null,
      tlsAuthorized: false,
      errorCode: null,
      errorDetail: null,
    };

    let settled = false;
    const finish = (socket) => {
      if (settled) return;
      settled = true;
      if (socket && !socket.destroyed) {
        try {
          socket.destroy();
        } catch {
          // ignore close errors
        }
      }
      resolve(result);
    };

    if (secure) {
      const tlsSocket = tls.connect(
        {
          host,
          port,
          servername: host,
          minVersion: 'TLSv1.2',
          rejectUnauthorized: true,
        },
        () => {
          result.tcpConnected = true;
          result.tlsNegotiated = true;
          result.tlsProtocol = tlsSocket.getProtocol() || null;
          result.tlsAuthorized = Boolean(tlsSocket.authorized);
        }
      );

      tlsSocket.setTimeout(timeoutMs);
      tlsSocket.on('data', (chunk) => {
        result.banner += chunk.toString('utf8');
        if (result.banner.includes('220')) {
          tlsSocket.write('QUIT\r\n');
          finish(tlsSocket);
        }
      });
      tlsSocket.on('timeout', () => {
        result.errorCode = 'ETIMEDOUT';
        result.errorDetail = `TLS connection to ${host}:${port} timed out after ${timeoutMs}ms.`;
        finish(tlsSocket);
      });
      tlsSocket.on('error', (err) => {
        result.errorCode = err && err.code ? String(err.code) : 'ESOCKET';
        result.errorDetail = err && err.message ? String(err.message) : 'TLS socket error.';
        finish(tlsSocket);
      });
      return;
    }

    const socket = net.createConnection({ host, port });
    socket.setTimeout(timeoutMs);
    let stage = 'BANNER';
    let buffer = '';

    socket.on('connect', () => {
      result.tcpConnected = true;
    });

    socket.on('data', (chunk) => {
      buffer += chunk.toString('utf8');
      if (!buffer.includes('\n')) return;

      if (stage === 'BANNER') {
        result.banner = buffer.trim();
        buffer = '';
        if (!result.banner.startsWith('220')) {
          result.errorCode = 'EPROTOCOL';
          result.errorDetail = 'SMTP server did not return a 220 ready banner.';
          finish(socket);
          return;
        }
        stage = 'EHLO';
        socket.write('EHLO localhost\r\n');
        return;
      }

      if (stage === 'EHLO') {
        if (!buffer.includes('250 ')) return;
        const supportsStarttls = /STARTTLS/i.test(buffer);
        buffer = '';
        if (!supportsStarttls) {
          result.errorCode = 'ETLS';
          result.errorDetail = 'SMTP server did not advertise STARTTLS capability.';
          finish(socket);
          return;
        }
        stage = 'STARTTLS';
        socket.write('STARTTLS\r\n');
        return;
      }

      if (stage === 'STARTTLS') {
        const resp = buffer.trim();
        buffer = '';
        if (!resp.startsWith('220')) {
          result.errorCode = 'ETLS';
          result.errorDetail = 'SMTP server rejected STARTTLS upgrade.';
          finish(socket);
          return;
        }

        stage = 'UPGRADING';
        socket.removeAllListeners('data');
        socket.removeAllListeners('timeout');
        socket.removeAllListeners('error');

        const tlsSocket = tls.connect(
          {
            socket,
            servername: host,
            minVersion: 'TLSv1.2',
            rejectUnauthorized: true,
          },
          () => {
            result.tlsNegotiated = true;
            result.tlsProtocol = tlsSocket.getProtocol() || null;
            result.tlsAuthorized = Boolean(tlsSocket.authorized);
            tlsSocket.write('QUIT\r\n');
            finish(tlsSocket);
          }
        );

        tlsSocket.setTimeout(timeoutMs);
        tlsSocket.on('timeout', () => {
          result.errorCode = 'ETIMEDOUT';
          result.errorDetail = `STARTTLS handshake timed out after ${timeoutMs}ms.`;
          finish(tlsSocket);
        });
        tlsSocket.on('error', (err) => {
          result.errorCode = err && err.code ? String(err.code) : 'ETLS';
          result.errorDetail =
            err && err.message ? String(err.message) : 'TLS certificate or handshake error.';
          finish(tlsSocket);
        });
      }
    });

    socket.on('timeout', () => {
      result.errorCode = 'ETIMEDOUT';
      result.errorDetail = `TCP connection to ${host}:${port} timed out after ${timeoutMs}ms.`;
      finish(socket);
    });

    socket.on('error', (err) => {
      result.errorCode = err && err.code ? String(err.code) : 'ECONNECTION';
      result.errorDetail =
        err && err.message ? String(err.message) : 'Unable to establish TCP connection.';
      finish(socket);
    });
  });
}

export async function runSmtpDiagnostics(smtpConfig, deps = {}) {
  const lookupFn = deps.lookup || ((host) => dns.lookup(host));
  const probeFn = deps.probe || probeTcpAndStarttls;
  const verifyFn =
    deps.verify ||
    (async () => {
      const mailer = createGmailMailer(smtpConfig);
      return mailer.verify();
    });

  const report = {
    host: smtpConfig.host,
    port: smtpConfig.port,
    secure: smtpConfig.secure,
    configured: Boolean(smtpConfig.configured),
    configIssues: Array.isArray(smtpConfig.configIssues) ? [...smtpConfig.configIssues] : [],
    steps: {
      dnsResolution: { status: 'FAIL', detail: '', errorCode: null },
      smtpConnection: { status: 'FAIL', detail: '', errorCode: null },
      tlsNegotiation: { status: 'FAIL', detail: '', errorCode: null },
      authentication: { status: 'FAIL', detail: '', errorCode: null },
      transportVerification: { status: 'FAIL', detail: '', errorCode: null },
    },
    passed: false,
  };

  // 1. DNS Resolution
  try {
    const resolved = await lookupFn(smtpConfig.host);
    report.steps.dnsResolution = {
      status: 'PASS',
      detail: `Resolved ${smtpConfig.host} -> ${resolved.address} (IPv${resolved.family})`,
      errorCode: null,
    };
  } catch (err) {
    report.steps.dnsResolution = {
      status: 'FAIL',
      detail: `DNS lookup failed for ${smtpConfig.host}.`,
      errorCode: (err && err.code) || 'ENOTFOUND',
    };
    return report;
  }

  // 2 & 3. TCP Connection + STARTTLS Negotiation
  const probe = await probeFn({
    host: smtpConfig.host,
    port: smtpConfig.port,
    secure: smtpConfig.secure,
  });

  if (probe.tcpConnected && !(!probe.tlsNegotiated && !probe.banner && probe.errorCode)) {
    report.steps.smtpConnection = {
      status: 'PASS',
      detail: `Connected to ${smtpConfig.host}:${smtpConfig.port} (${probe.banner ? probe.banner.slice(0, 64) : 'TCP open'})`,
      errorCode: null,
    };
  } else {
    report.steps.smtpConnection = {
      status: 'FAIL',
      detail:
        probe.errorDetail ||
        `Could not connect to ${smtpConfig.host}:${smtpConfig.port} (port may be blocked by firewall/host).`,
      errorCode: probe.errorCode || 'ECONNECTION',
    };
    report.steps.tlsNegotiation = {
      status: 'FAIL',
      detail: 'Skipped because TCP connection failed.',
      errorCode: probe.errorCode || 'ECONNECTION',
    };
    return report;
  }

  if (probe.tlsNegotiated && probe.tlsAuthorized) {
    report.steps.tlsNegotiation = {
      status: 'PASS',
      detail: `Verified ${smtpConfig.secure ? 'implicit TLS' : 'STARTTLS'} (${probe.tlsProtocol || 'TLSv1.2+'}, certificate authorized)`,
      errorCode: null,
    };
  } else {
    report.steps.tlsNegotiation = {
      status: 'FAIL',
      detail: probe.errorDetail || 'TLS handshake or certificate verification failed.',
      errorCode: probe.errorCode || 'ETLS',
    };
    return report;
  }

  // 4 & 5. SMTP Authentication + Transport Readiness via Nodemailer verify()
  if (!smtpConfig.configured) {
    report.steps.authentication = {
      status: 'FAIL',
      detail: 'SMTP_USER, SMTP_PASS, or CONTACT_RECEIVER is missing or invalid.',
      errorCode: 'SMTP_NOT_CONFIGURED',
    };
    report.steps.transportVerification = {
      status: 'FAIL',
      detail: 'Skipped because SMTP credentials are not configured.',
      errorCode: 'SMTP_NOT_CONFIGURED',
    };
    return report;
  }

  try {
    await verifyFn();
    report.steps.authentication = {
      status: 'PASS',
      detail: `Authenticated as ${smtpConfig.user} (App Password redacted).`,
      errorCode: null,
    };
    report.steps.transportVerification = {
      status: 'PASS',
      detail: 'Nodemailer transporter.verify() succeeded — server ready to accept mail.',
      errorCode: null,
    };
    report.passed = true;
  } catch (err) {
    const classified = classifySmtpError(err);
    const rawCode = (err && err.code) || classified.code;
    if (classified.code === 'SMTP_AUTH_ERROR') {
      report.steps.authentication = {
        status: 'FAIL',
        detail: classified.message,
        errorCode: String(rawCode),
      };
      report.steps.transportVerification = {
        status: 'FAIL',
        detail: 'Transport verification failed due to SMTP authentication rejection.',
        errorCode: String(rawCode),
      };
    } else {
      report.steps.authentication = {
        status: 'FAIL',
        detail: `Could not complete authentication (${rawCode}).`,
        errorCode: String(rawCode),
      };
      report.steps.transportVerification = {
        status: 'FAIL',
        detail: classified.message,
        errorCode: String(rawCode),
      };
    }
  }

  return report;
}

export function formatDiagnosticReport(report) {
  const s = report.steps;
  const line = (label, step) => {
    const suffix =
      step.status === 'FAIL' && step.errorCode
        ? ` [${step.errorCode}] — ${step.detail}`
        : step.detail
          ? ` — ${step.detail}`
          : '';
    return `${label}: ${step.status}${suffix}`;
  };

  const lines = [
    'SMTP DIAGNOSTIC REPORT',
    `Target: ${report.host}:${report.port} (secure=${report.secure})`,
    '',
    line('DNS Resolution', s.dnsResolution),
    line('SMTP Connection', s.smtpConnection),
    line('TLS Negotiation', s.tlsNegotiation),
    line('Authentication', s.authentication),
    line('Transport Verification', s.transportVerification),
  ];

  if (report.configIssues.length > 0) {
    lines.push('', 'Configuration Warnings:', ...report.configIssues.map((i) => `- ${i}`));
  }

  return lines.join('\n');
}
