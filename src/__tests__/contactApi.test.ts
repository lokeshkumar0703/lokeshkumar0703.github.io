// @vitest-environment node
import request from 'supertest';
import { describe, expect, it, vi } from 'vitest';
import { createApp } from '../../server/app.js';
import { loadServerEnv } from '../../server/config/env.js';
import { buildContactEmail, createGmailMailer } from '../../server/services/mailer.js';
import {
  formatDiagnosticReport,
  runSmtpDiagnostics,
} from '../../server/services/smtpDiagnostics.js';

const MOCK_ENV = {
  port: 5000,
  corsOrigins: ['http://127.0.0.1:5173'],
  smtp: {
    host: 'smtp.gmail.com',
    port: 587,
    secure: false,
    user: 'owner@gmail.com',
    pass: 'super-secret-app-password',
    receiver: 'owner@gmail.com',
    configured: true,
    configIssues: [],
  },
  gmailWebhook: {
    url: '',
    secret: '',
    receiver: 'owner@gmail.com',
    configured: false,
  },
  rateLimit: {
    windowMs: 60_000,
    max: 5,
  },
};

const VALID_BODY = {
  fullName: 'Priya Sharma',
  email: 'priya@example.com',
  subject: 'Full-Stack Developer Role',
  message: 'Hi Lokesh, we reviewed your portfolio and would like to schedule an interview.',
  website: '',
};

describe('POST /api/contact — Gmail SMTP Backend API', () => {
  it('builds exact email format with Gmail sender, visitor Reply-To, and escaped HTML', () => {
    const mail = buildContactEmail(
      {
        fullName: 'Priya <Admin>',
        email: 'priya@example.com',
        subject: 'React Role',
        message: 'Hello!\n<script>alert(1)</script>',
      },
      MOCK_ENV.smtp
    );

    expect(mail.from).toEqual({
      name: 'Portfolio Contact Form',
      address: 'owner@gmail.com',
    });
    expect(mail.to).toBe('owner@gmail.com');
    expect(mail.replyTo).toEqual({
      name: 'Priya <Admin>',
      address: 'priya@example.com',
    });
    expect(mail.subject).toBe('Portfolio Contact: React Role');
    expect(mail.text).toBe(
      [
        'New Portfolio Contact Message',
        '',
        'Name: Priya <Admin>',
        'Email: priya@example.com',
        'Subject: React Role',
        '',
        'Message:',
        'Hello!\n<script>alert(1)</script>',
      ].join('\n')
    );
    expect(mail.html).toContain('&lt;script&gt;alert(1)&lt;/script&gt;');
    expect(mail.html).not.toContain('<script>');
  });

  it('delivers valid contact submission via mailer and returns 200 ok', async () => {
    const sendContactEmail = vi.fn().mockResolvedValue({ messageId: '<test-1@gmail.com>' });
    const app = createApp({
      env: MOCK_ENV,
      mailer: { isConfigured: () => true, sendContactEmail },
    });

    const res = await request(app)
      .post('/api/contact')
      .set('Origin', 'http://127.0.0.1:5173')
      .send(VALID_BODY);

    expect(res.status).toBe(200);
    expect(res.body.ok).toBe(true);
    expect(sendContactEmail).toHaveBeenCalledTimes(1);
    expect(sendContactEmail).toHaveBeenCalledWith({
      fullName: 'Priya Sharma',
      email: 'priya@example.com',
      subject: 'Full-Stack Developer Role',
      message: VALID_BODY.message,
    });
  });

  it('rejects empty form submissions with 400 and field errors', async () => {
    const sendContactEmail = vi.fn();
    const app = createApp({
      env: MOCK_ENV,
      mailer: { isConfigured: () => true, sendContactEmail },
    });

    const res = await request(app).post('/api/contact').send({});
    expect(res.status).toBe(400);
    expect(res.body.ok).toBe(false);
    expect(res.body.errors).toMatchObject({
      fullName: expect.any(String),
      email: expect.any(String),
      subject: expect.any(String),
      message: expect.any(String),
    });
    expect(sendContactEmail).not.toHaveBeenCalled();
  });

  it('rejects invalid email and SMTP header injection payloads', async () => {
    const sendContactEmail = vi.fn();
    const app = createApp({
      env: MOCK_ENV,
      mailer: { isConfigured: () => true, sendContactEmail },
    });

    const res = await request(app)
      .post('/api/contact')
      .send({
        ...VALID_BODY,
        email: 'visitor@example.com\r\nBcc: attacker@evil.com',
      });

    expect(res.status).toBe(400);
    expect(res.body.errors.email).toBeDefined();
    expect(sendContactEmail).not.toHaveBeenCalled();
  });

  it('rejects messages exceeding the 3000-character limit', async () => {
    const sendContactEmail = vi.fn();
    const app = createApp({
      env: MOCK_ENV,
      mailer: { isConfigured: () => true, sendContactEmail },
    });

    const res = await request(app)
      .post('/api/contact')
      .send({
        ...VALID_BODY,
        message: 'A'.repeat(3001),
      });

    expect(res.status).toBe(400);
    expect(res.body.errors.message).toMatch(/3000/);
    expect(sendContactEmail).not.toHaveBeenCalled();
  });

  it('silently drops honeypot spam without invoking SMTP', async () => {
    const sendContactEmail = vi.fn();
    const app = createApp({
      env: MOCK_ENV,
      mailer: { isConfigured: () => true, sendContactEmail },
    });

    const res = await request(app)
      .post('/api/contact')
      .send({ ...VALID_BODY, website: 'https://spam-bot.example' });

    expect(res.status).toBe(200);
    expect(res.body.ok).toBe(true);
    expect(sendContactEmail).not.toHaveBeenCalled();
  });

  it('enforces rate limiting on repeated submissions (429)', async () => {
    const sendContactEmail = vi.fn().mockResolvedValue({ messageId: '<ok>' });
    const app = createApp({
      env: MOCK_ENV,
      mailer: { isConfigured: () => true, sendContactEmail },
      rateLimitMax: 2,
      rateLimitWindowMs: 60_000,
    });

    const r1 = await request(app).post('/api/contact').send(VALID_BODY);
    const r2 = await request(app).post('/api/contact').send(VALID_BODY);
    const r3 = await request(app).post('/api/contact').send(VALID_BODY);

    expect(r1.status).toBe(200);
    expect(r2.status).toBe(200);
    expect(r3.status).toBe(429);
    expect(r3.body.code).toBe('RATE_LIMITED');
    expect(sendContactEmail).toHaveBeenCalledTimes(2);
  });

  it('handles SMTP authentication failure (EAUTH) without leaking credentials', async () => {
    const authErr = Object.assign(
      new Error('Invalid login: 535-5.7.8 super-secret-app-password rejected'),
      { code: 'EAUTH', responseCode: 535 }
    );
    const sendContactEmail = vi.fn().mockRejectedValue(authErr);
    const app = createApp({
      env: MOCK_ENV,
      mailer: { isConfigured: () => true, sendContactEmail },
    });

    const res = await request(app).post('/api/contact').send(VALID_BODY);
    expect(res.status).toBe(502);
    expect(res.body.ok).toBe(false);
    expect(res.body.code).toBe('SMTP_AUTH_ERROR');
    expect(JSON.stringify(res.body)).not.toContain('super-secret-app-password');
  });

  it('returns 503 when SMTP credentials are not configured', async () => {
    const app = createApp({
      env: { ...MOCK_ENV, smtp: { ...MOCK_ENV.smtp, configured: false } },
      mailer: { isConfigured: () => false, sendContactEmail: vi.fn() },
    });

    const res = await request(app).post('/api/contact').send(VALID_BODY);
    expect(res.status).toBe(503);
    expect(res.body.code).toBe('SMTP_NOT_CONFIGURED');
  });

  it('blocks disallowed CORS origins with 403', async () => {
    const app = createApp({
      env: MOCK_ENV,
      mailer: { isConfigured: () => true, sendContactEmail: vi.fn() },
    });

    const res = await request(app)
      .post('/api/contact')
      .set('Origin', 'https://untrusted-origin.example')
      .send(VALID_BODY);

    expect(res.status).toBe(403);
    expect(res.body.code).toBe('CORS_FORBIDDEN');
  });

  it('delivers via HTTPS Google Apps Script Gmail bridge when configured', async () => {
    const fetchMock = vi.fn().mockResolvedValue({
      ok: true,
      status: 200,
      json: async () => ({ ok: true, message: 'Email delivered via Gmail.' }),
    });

    const mailer = createGmailMailer(
      { ...MOCK_ENV.smtp, configured: false },
      {
        configured: true,
        url: 'https://script.google.com/macros/s/test-deploy/exec',
        secret: 'strong-shared-secret-1234',
        receiver: 'owner@gmail.com',
      },
      fetchMock as unknown as typeof fetch
    );

    const app = createApp({ env: MOCK_ENV, mailer });
    const res = await request(app).post('/api/contact').send(VALID_BODY);

    expect(res.status).toBe(200);
    expect(res.body.ok).toBe(true);
    expect(fetchMock).toHaveBeenCalledTimes(1);
    const [calledUrl, init] = fetchMock.mock.calls[0];
    expect(calledUrl).toBe('https://script.google.com/macros/s/test-deploy/exec');
    const sent = JSON.parse(String(init.body));
    expect(sent.secret).toBe('strong-shared-secret-1234');
    expect(sent.to).toBe('owner@gmail.com');
    expect(sent.replyTo).toBe('priya@example.com');
    expect(sent.subject).toBe('Portfolio Contact: Full-Stack Developer Role');
  });

  it('returns 502 SMTP_AUTH_ERROR when Gmail webhook rejects invalid secret', async () => {
    const fetchMock = vi.fn().mockResolvedValue({
      ok: true,
      status: 200,
      json: async () => ({ ok: false, code: 'UNAUTHORIZED', message: 'Invalid webhook secret.' }),
    });

    const mailer = createGmailMailer(
      { ...MOCK_ENV.smtp, configured: false },
      {
        configured: true,
        url: 'https://script.google.com/macros/s/test-deploy/exec',
        secret: 'wrong-secret-1234',
        receiver: 'owner@gmail.com',
      },
      fetchMock as unknown as typeof fetch
    );

    const app = createApp({ env: MOCK_ENV, mailer });
    const res = await request(app).post('/api/contact').send(VALID_BODY);

    expect(res.status).toBe(502);
    expect(res.body.code).toBe('SMTP_AUTH_ERROR');
    expect(JSON.stringify(res.body)).not.toContain('wrong-secret-1234');
  });

  it('rejects empty name, empty subject, and empty message individually (TC-002, TC-004, TC-005)', async () => {
    const sendContactEmail = vi.fn();
    const app = createApp({
      env: MOCK_ENV,
      mailer: { isConfigured: () => true, sendContactEmail },
    });

    const rName = await request(app)
      .post('/api/contact')
      .send({ ...VALID_BODY, fullName: '   ' });
    expect(rName.status).toBe(400);
    expect(rName.body.errors.fullName).toMatch(/required/i);

    const rSubject = await request(app)
      .post('/api/contact')
      .send({ ...VALID_BODY, subject: '' });
    expect(rSubject.status).toBe(400);
    expect(rSubject.body.errors.subject).toMatch(/required/i);

    const rMessage = await request(app)
      .post('/api/contact')
      .send({ ...VALID_BODY, message: '' });
    expect(rMessage.status).toBe(400);
    expect(rMessage.body.errors.message).toMatch(/required/i);

    expect(sendContactEmail).not.toHaveBeenCalled();
  });

  it('classifies ETIMEDOUT, EENVELOPE, TLS cert errors, and Gmail 421 rate limits safely (TC-010, TC-011)', async () => {
    const cases = [
      {
        err: Object.assign(new Error('Connection timed out'), { code: 'ETIMEDOUT' }),
        status: 502,
        code: 'SMTP_CONNECTION_ERROR',
      },
      {
        err: Object.assign(new Error('550 5.1.1 User unknown'), {
          code: 'EENVELOPE',
          responseCode: 550,
        }),
        status: 502,
        code: 'SMTP_ENVELOPE_ERROR',
      },
      {
        err: Object.assign(new Error('self-signed certificate'), {
          code: 'UNABLE_TO_VERIFY_LEAF_SIGNATURE',
        }),
        status: 502,
        code: 'SMTP_TLS_ERROR',
      },
      {
        err: Object.assign(new Error('421 4.7.0 Try again later'), {
          code: 'EPROTOCOL',
          responseCode: 421,
        }),
        status: 503,
        code: 'SMTP_RATE_LIMITED',
      },
    ];

    for (const c of cases) {
      const app = createApp({
        env: MOCK_ENV,
        mailer: { isConfigured: () => true, sendContactEmail: vi.fn().mockRejectedValue(c.err) },
      });
      const res = await request(app).post('/api/contact').send(VALID_BODY);
      expect(res.status).toBe(c.status);
      expect(res.body.ok).toBe(false);
      expect(res.body.code).toBe(c.code);
    }
  });

  it('validates SMTP environment parsing and strips quotes/spaces safely', () => {
    const parsed = loadServerEnv({
      SMTP_HOST: ' "smtp.gmail.com" ',
      SMTP_PORT: '587',
      SMTP_SECURE: 'false',
      SMTP_USER: '"lokesh@gmail.com"',
      SMTP_PASS: ' abcd efgh ijkl mnop ',
      CONTACT_RECEIVER: 'lokesh@gmail.com',
    });

    expect(parsed.smtp.host).toBe('smtp.gmail.com');
    expect(parsed.smtp.port).toBe(587);
    expect(parsed.smtp.secure).toBe(false);
    expect(parsed.smtp.user).toBe('lokesh@gmail.com');
    expect(parsed.smtp.pass).toBe('abcdefghijklmnop');
    expect(parsed.smtp.configured).toBe(true);
    expect(parsed.smtp.configIssues).toEqual([]);

    const bad = loadServerEnv({
      SMTP_HOST: 'smtp.gmail.com',
      SMTP_PORT: '587',
      SMTP_SECURE: 'true',
      SMTP_USER: 'not-an-email',
      SMTP_PASS: 'short',
      CONTACT_RECEIVER: 'also-invalid',
    });
    expect(bad.smtp.configured).toBe(false);
    expect(bad.smtp.configIssues.length).toBeGreaterThanOrEqual(3);
  });

  it('runs 5-stage SMTP diagnostics and formats report without exposing secrets', async () => {
    const passReport = await runSmtpDiagnostics(MOCK_ENV.smtp, {
      lookup: async () => ({ address: '142.250.102.108', family: 4 }),
      probe: async () => ({
        tcpConnected: true,
        banner: '220 smtp.gmail.com ESMTP',
        tlsNegotiated: true,
        tlsProtocol: 'TLSv1.3',
        tlsAuthorized: true,
        errorCode: null,
        errorDetail: null,
      }),
      verify: async () => true,
    });

    expect(passReport.passed).toBe(true);
    expect(passReport.steps.dnsResolution.status).toBe('PASS');
    expect(passReport.steps.smtpConnection.status).toBe('PASS');
    expect(passReport.steps.tlsNegotiation.status).toBe('PASS');
    expect(passReport.steps.authentication.status).toBe('PASS');
    expect(passReport.steps.transportVerification.status).toBe('PASS');

    const formatted = formatDiagnosticReport(passReport);
    expect(formatted).toContain('SMTP DIAGNOSTIC REPORT');
    expect(formatted).toContain('DNS Resolution: PASS');
    expect(formatted).toContain('TLS Negotiation: PASS');
    expect(formatted).not.toContain('super-secret-app-password');

    const authFailReport = await runSmtpDiagnostics(MOCK_ENV.smtp, {
      lookup: async () => ({ address: '142.250.102.108', family: 4 }),
      probe: async () => ({
        tcpConnected: true,
        banner: '220 smtp.gmail.com ESMTP',
        tlsNegotiated: true,
        tlsProtocol: 'TLSv1.3',
        tlsAuthorized: true,
        errorCode: null,
        errorDetail: null,
      }),
      verify: async () => {
        throw Object.assign(new Error('535 Invalid credentials'), {
          code: 'EAUTH',
          responseCode: 535,
        });
      },
    });
    expect(authFailReport.passed).toBe(false);
    expect(authFailReport.steps.tlsNegotiation.status).toBe('PASS');
    expect(authFailReport.steps.authentication.status).toBe('FAIL');
    expect(authFailReport.steps.authentication.errorCode).toBe('EAUTH');
  });
});
