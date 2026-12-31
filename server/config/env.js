import dotenv from 'dotenv';

dotenv.config();

const DEFAULT_ORIGINS = [
  'http://127.0.0.1:5173',
  'http://localhost:5173',
  'http://127.0.0.1:4173',
  'http://localhost:4173',
];

function parseBoolean(value, fallback = false) {
  if (typeof value !== 'string') return fallback;
  return value.trim().toLowerCase() === 'true';
}

function parseNumber(value, fallback) {
  const n = Number(value);
  return Number.isFinite(n) && n > 0 ? n : fallback;
}

export function loadServerEnv(source = process.env) {
  const smtpUser = (source.SMTP_USER || '').trim();
  // Gmail App Passwords are shown in 4-character groups; strip spaces safely
  const smtpPass = (source.SMTP_PASS || '').replace(/\s+/g, '');
  const contactReceiver = (source.CONTACT_RECEIVER || smtpUser).trim();

  const webhookUrl = (source.GMAIL_WEBHOOK_URL || '').trim();
  const webhookSecret = (source.GMAIL_WEBHOOK_SECRET || '').trim();

  const corsOrigins = (source.CORS_ORIGIN || '')
    .split(',')
    .map((origin) => origin.trim())
    .filter(Boolean);

  const isPlaceholder = (val) =>
    !val || val.startsWith('YOUR_GMAIL_') || val.includes('your_app_password');

  const smtpConfigured =
    !isPlaceholder(smtpUser) &&
    !isPlaceholder(smtpPass) &&
    !isPlaceholder(contactReceiver);

  const webhookConfigured =
    webhookUrl.startsWith('https://') &&
    webhookSecret.length >= 8 &&
    !isPlaceholder(contactReceiver);

  return {
    host: (source.HOST || '0.0.0.0').trim(),
    port: parseNumber(source.PORT, 5000),
    corsOrigins: corsOrigins.length > 0 ? corsOrigins : DEFAULT_ORIGINS,
    smtp: {
      host: (source.SMTP_HOST || 'smtp.gmail.com').trim(),
      port: parseNumber(source.SMTP_PORT, 587),
      secure: parseBoolean(source.SMTP_SECURE, false),
      user: smtpUser,
      pass: smtpPass,
      receiver: contactReceiver,
      configured: smtpConfigured,
    },
    gmailWebhook: {
      url: webhookUrl,
      secret: webhookSecret,
      receiver: contactReceiver,
      configured: webhookConfigured,
    },
    rateLimit: {
      windowMs: parseNumber(source.RATE_LIMIT_WINDOW_MS, 15 * 60 * 1000),
      max: parseNumber(source.RATE_LIMIT_MAX, 5),
    },
  };
}
