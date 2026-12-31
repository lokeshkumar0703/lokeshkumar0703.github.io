import cors from 'cors';
import express from 'express';
import rateLimit from 'express-rate-limit';
import helmet from 'helmet';
import { loadServerEnv } from './config/env.js';
import { classifySmtpError, createGmailMailer } from './services/mailer.js';
import { validateContactPayload } from './utils/validation.js';

export function createApp(options = {}) {
  const env = options.env || loadServerEnv();
  const mailer = options.mailer || createGmailMailer(env.smtp, env.gmailWebhook);

  const app = express();
  app.disable('x-powered-by');
  app.set('trust proxy', 1);

  app.use(
    helmet({
      crossOriginResourcePolicy: { policy: 'cross-origin' },
    })
  );

  app.use(
    cors({
      origin(origin, callback) {
        // Allow same-origin requests or server-to-server health checks without Origin header
        if (!origin) return callback(null, true);
        if (env.corsOrigins.includes(origin)) {
          return callback(null, true);
        }
        const corsErr = new Error('Origin not allowed by CORS policy.');
        corsErr.status = 403;
        return callback(corsErr);
      },
      methods: ['GET', 'POST', 'OPTIONS'],
      allowedHeaders: ['Content-Type'],
      maxAge: 600,
    })
  );

  app.use(express.json({ limit: '16kb' }));

  const contactLimiter = rateLimit({
    windowMs: options.rateLimitWindowMs ?? env.rateLimit.windowMs,
    max: options.rateLimitMax ?? env.rateLimit.max,
    standardHeaders: true,
    legacyHeaders: false,
    message: {
      ok: false,
      code: 'RATE_LIMITED',
      message: 'Too many messages sent recently. Please wait a few minutes before trying again.',
    },
  });

  app.get('/api/health', (_req, res) => {
    res.status(200).json({
      status: 'ok',
      smtpConfigured: mailer.isConfigured(),
      transport: typeof mailer.getTransportName === 'function' ? mailer.getTransportName() : 'custom',
    });
  });

  app.post('/api/contact', contactLimiter, async (req, res) => {
    const validation = validateContactPayload(req.body);

    if (!validation.ok) {
      return res.status(400).json({
        ok: false,
        code: 'VALIDATION_ERROR',
        message: 'Please correct the highlighted fields and try again.',
        errors: validation.errors,
      });
    }

    // Silent accept for bots caught by honeypot field without invoking SMTP
    if (validation.isSpam) {
      return res.status(200).json({
        ok: true,
        message: 'Message received.',
      });
    }

    if (!mailer.isConfigured()) {
      return res.status(503).json({
        ok: false,
        code: 'SMTP_NOT_CONFIGURED',
        message:
          'Email delivery is not configured on the server yet. Please reach out directly via email.',
      });
    }

    try {
      await mailer.sendContactEmail(validation.data);
      return res.status(200).json({
        ok: true,
        message: 'Message sent! Thank you for reaching out — I will reply to your email soon.',
      });
    } catch (err) {
      if (err && err.code === 'SMTP_NOT_CONFIGURED') {
        return res.status(503).json({
          ok: false,
          code: 'SMTP_NOT_CONFIGURED',
          message:
            'Email delivery is not configured on the server yet. Please reach out directly via email.',
        });
      }

      const classified = classifySmtpError(err);
      let safeDetail =
        classified.code !== 'SMTP_AUTH_ERROR' && err && err.message
          ? String(err.message)
              .replace(/[\r\n]+/g, ' ')
              .slice(0, 240)
          : undefined;
      if (safeDetail) {
        if (env.smtp.pass) safeDetail = safeDetail.split(env.smtp.pass).join('[REDACTED]');
        if (env.gmailWebhook.secret) {
          safeDetail = safeDetail.split(env.gmailWebhook.secret).join('[REDACTED]');
        }
      }
      console.error('[contact-api] Delivery error:', {
        code: classified.code,
        rawCode: err && err.code ? String(err.code) : undefined,
        responseCode: err && typeof err.responseCode === 'number' ? err.responseCode : undefined,
        detail: safeDetail,
      });
      return res.status(classified.status).json({
        ok: false,
        code: classified.code,
        message: classified.message,
      });
    }
  });

  // Handle malformed JSON or CORS rejections safely without leaking stack traces
  app.use((err, _req, res, _next) => {
    if (err && err.type === 'entity.parse.failed') {
      return res.status(400).json({
        ok: false,
        code: 'INVALID_JSON',
        message: 'Invalid JSON request body.',
      });
    }
    if (err && err.status === 403) {
      return res.status(403).json({
        ok: false,
        code: 'CORS_FORBIDDEN',
        message: 'Request origin is not permitted.',
      });
    }
    return res.status(500).json({
      ok: false,
      code: 'INTERNAL_ERROR',
      message: 'An unexpected server error occurred. Please try again later.',
    });
  });

  return app;
}
