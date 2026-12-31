import nodemailer from 'nodemailer';
import { escapeHtml } from '../utils/validation.js';

export function buildContactEmail({ fullName, email, subject, message }, smtpConfig) {
  const emailSubject = `Portfolio Contact: ${subject}`;

  const textBody = [
    'New Portfolio Contact Message',
    '',
    `Name: ${fullName}`,
    `Email: ${email}`,
    `Subject: ${subject}`,
    '',
    'Message:',
    message,
  ].join('\n');

  const safeHtmlMessage = escapeHtml(message).replace(/\n/g, '<br />');
  const htmlBody = `
    <div style="font-family: Inter, Arial, sans-serif; color: #15171a; line-height: 1.6; max-width: 640px;">
      <h2 style="margin: 0 0 16px; font-size: 20px; color: #08090a;">New Portfolio Contact Message</h2>
      <p style="margin: 4px 0;"><strong>Name:</strong> ${escapeHtml(fullName)}</p>
      <p style="margin: 4px 0;"><strong>Email:</strong> ${escapeHtml(email)}</p>
      <p style="margin: 4px 0;"><strong>Subject:</strong> ${escapeHtml(subject)}</p>
      <hr style="border: 0; border-top: 1px solid #e2e5ea; margin: 18px 0;" />
      <p style="margin: 0 0 8px;"><strong>Message:</strong></p>
      <div style="padding: 14px 16px; background: #f6f7f9; border-radius: 8px; white-space: pre-wrap;">${safeHtmlMessage}</div>
    </div>
  `.trim();

  return {
    // Always send from the configured Gmail address; visitor cannot spoof sender
    from: {
      name: 'Portfolio Contact Form',
      address: smtpConfig.user || smtpConfig.receiver,
    },
    to: smtpConfig.receiver,
    replyTo: {
      name: fullName,
      address: email,
    },
    subject: emailSubject,
    text: textBody,
    html: htmlBody,
  };
}

export function classifySmtpError(err) {
  const code = err && typeof err === 'object' ? String(err.code || '') : '';
  const responseCode =
    err && typeof err === 'object' && typeof err.responseCode === 'number'
      ? err.responseCode
      : 0;

  if (code === 'EAUTH' || code === 'UNAUTHORIZED' || responseCode === 535 || responseCode === 534) {
    return {
      status: 502,
      code: 'SMTP_AUTH_ERROR',
      message:
        'Email service authentication failed. Please contact the site owner directly via email.',
    };
  }

  if (
    code === 'ETLS' ||
    code === 'UNABLE_TO_VERIFY_LEAF_SIGNATURE' ||
    code === 'DEPTH_ZERO_SELF_SIGNED_CERT' ||
    code === 'CERT_HAS_EXPIRED' ||
    code === 'ERR_TLS_CERT_ALTNAME_INVALID'
  ) {
    return {
      status: 502,
      code: 'SMTP_TLS_ERROR',
      message:
        'Secure TLS handshake with the email server failed. Please try again later or email directly.',
    };
  }

  if (
    code === 'ETIMEDOUT' ||
    code === 'ECONNECTION' ||
    code === 'ESOCKET' ||
    code === 'EDNS' ||
    code === 'ENOTFOUND' ||
    code === 'ENETUNREACH' ||
    code === 'ECONNREFUSED' ||
    code === 'ECONNRESET' ||
    code === 'ABORT_ERR'
  ) {
    return {
      status: 502,
      code: 'SMTP_CONNECTION_ERROR',
      message:
        'Could not connect to the email server right now. Please try again in a moment.',
    };
  }

  if (responseCode === 421 || responseCode === 450 || responseCode === 451 || responseCode === 454) {
    return {
      status: 503,
      code: 'SMTP_RATE_LIMITED',
      message:
        'The email provider is temporarily rate-limiting requests. Please try again in a few minutes.',
    };
  }

  if (code === 'EENVELOPE' || code === 'EMESSAGE' || responseCode === 550 || responseCode === 553) {
    return {
      status: 502,
      code: 'SMTP_ENVELOPE_ERROR',
      message:
        'The email server rejected the sender or recipient envelope. Please contact the site owner directly.',
    };
  }

  return {
    status: 502,
    code: 'EMAIL_DELIVERY_ERROR',
    message:
      'Failed to deliver your message right now. Please try again or email directly.',
  };
}

export function createGmailMailer(smtpConfig, webhookConfig = { configured: false }, fetchImpl = fetch) {
  let transporter = null;

  const useWebhook = Boolean(webhookConfig && webhookConfig.configured);
  const useSmtp = Boolean(smtpConfig && smtpConfig.configured);

  function getTransporter() {
    if (!useSmtp) {
      const err = new Error('SMTP credentials are not configured.');
      err.code = 'SMTP_NOT_CONFIGURED';
      throw err;
    }

    if (!transporter) {
      transporter = nodemailer.createTransport({
        host: smtpConfig.host,
        port: smtpConfig.port,
        secure: smtpConfig.secure, // false for STARTTLS on port 587
        requireTLS: !smtpConfig.secure,
        auth: {
          user: smtpConfig.user,
          pass: smtpConfig.pass,
        },
        tls: {
          minVersion: 'TLSv1.2',
          rejectUnauthorized: true,
        },
        connectionTimeout: 10_000,
        greetingTimeout: 10_000,
        socketTimeout: 15_000,
      });
    }

    return transporter;
  }

  async function sendViaGmailWebhook(payload) {
    const mailOptions = buildContactEmail(payload, {
      user: smtpConfig.user || webhookConfig.receiver,
      receiver: webhookConfig.receiver || smtpConfig.receiver,
    });

    const controller = new AbortController();
    const timeoutId = setTimeout(() => controller.abort(), 15_000);

    try {
      const res = await fetchImpl(webhookConfig.url, {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          Accept: 'application/json',
        },
        redirect: 'follow',
        body: JSON.stringify({
          secret: webhookConfig.secret,
          to: mailOptions.to,
          replyTo: payload.email,
          fromName: 'Portfolio Contact Form',
          subject: mailOptions.subject,
          text: mailOptions.text,
          html: mailOptions.html,
        }),
        signal: controller.signal,
      });

      let data = null;
      try {
        data = await res.json();
      } catch {
        data = null;
      }

      if (!res.ok || !data || data.ok !== true) {
        const err = new Error((data && data.message) || `Gmail webhook HTTP ${res.status}`);
        err.code = (data && data.code) || 'EMAIL_DELIVERY_ERROR';
        throw err;
      }

      return { messageId: `gmail-webhook-${Date.now()}` };
    } catch (err) {
      if (err && err.name === 'AbortError') {
        const timeoutErr = new Error('Gmail webhook timed out.');
        timeoutErr.code = 'ETIMEDOUT';
        throw timeoutErr;
      }
      throw err;
    } finally {
      clearTimeout(timeoutId);
    }
  }

  return {
    isConfigured: () => useWebhook || useSmtp,
    getTransportName: () => (useWebhook ? 'gmail-https-bridge' : useSmtp ? 'gmail-smtp' : 'none'),
    async verify() {
      const transport = getTransporter();
      return transport.verify();
    },
    async sendContactEmail(payload) {
      if (useWebhook) {
        return sendViaGmailWebhook(payload);
      }
      const transport = getTransporter();
      const mailOptions = buildContactEmail(payload, smtpConfig);
      return transport.sendMail(mailOptions);
    },
  };
}
