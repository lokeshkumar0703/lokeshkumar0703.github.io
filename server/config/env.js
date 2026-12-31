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

const EMAIL_REGEX =
  /^[a-zA-Z0-9.!#$%&'*+/=?^_`{|}~-]+@[a-zA-Z0-9](?:[a-zA-Z0-9-]{0,61}[a-zA-Z0-9])?(?:\.[a-zA-Z0-9](?:[a-zA-Z0-9-]{0,61}[a-zA-Z0-9])?)+$/;

function stripWrappingQuotes(value) {
  if (typeof value !== 'string') return '';
  const trimmed = value.trim();
  if (
    (trimmed.startsWith('"') && trimmed.endsWith('"')) ||
    (trimmed.startsWith("'") && trimmed.endsWith("'"))
  ) {
    return trimmed.slice(1, -1).trim();
  }
  return trimmed;
}

export function loadServerEnv(source = process.env) {
  const smtpHost = stripWrappingQuotes(source.SMTP_HOST || 'smtp.gmail.com');
  const smtpPort = parseNumber(source.SMTP_PORT, 587);
  const smtpSecure = parseBoolean(source.SMTP_SECURE, false);
  const smtpUser = stripWrappingQuotes(source.SMTP_USER || '');
  // Gmail App Passwords are shown in 4-character groups; strip spaces & wrapping quotes safely
  const smtpPass = stripWrappingQuotes(source.SMTP_PASS || '').replace(/\s+/g, '');
  const contactReceiver = stripWrappingQuotes(source.CONTACT_RECEIVER || smtpUser);

  const webhookUrl = stripWrappingQuotes(source.GMAIL_WEBHOOK_URL || '');
  const webhookSecret = stripWrappingQuotes(source.GMAIL_WEBHOOK_SECRET || '');

  const corsOrigins = (source.CORS_ORIGIN || '')
    .split(',')
    .map((origin) => stripWrappingQuotes(origin))
    .filter(Boolean);

  const isPlaceholder = (val) =>
    !val || val.startsWith('YOUR_GMAIL_') || val.includes('your_app_password');

  const configIssues = [];
  if (isPlaceholder(smtpUser)) {
    configIssues.push('SMTP_USER is missing or still set to a placeholder.');
  } else if (!EMAIL_REGEX.test(smtpUser)) {
    configIssues.push('SMTP_USER is not a valid email address.');
  }

  if (isPlaceholder(smtpPass)) {
    configIssues.push('SMTP_PASS is missing or still set to a placeholder.');
  } else if (smtpHost === 'smtp.gmail.com' && smtpPass.length !== 16) {
    configIssues.push(
      `SMTP_PASS length is ${smtpPass.length} characters (Google App Passwords are 16 characters without spaces).`
    );
  }

  if (isPlaceholder(contactReceiver)) {
    configIssues.push('CONTACT_RECEIVER is missing or still set to a placeholder.');
  } else if (!EMAIL_REGEX.test(contactReceiver)) {
    configIssues.push('CONTACT_RECEIVER is not a valid email address.');
  }

  if (smtpPort === 587 && smtpSecure) {
    configIssues.push('SMTP_PORT=587 requires SMTP_SECURE=false for STARTTLS.');
  }
  if (smtpPort === 465 && !smtpSecure) {
    configIssues.push('SMTP_PORT=465 requires SMTP_SECURE=true for implicit TLS.');
  }

  const smtpConfigured =
    !isPlaceholder(smtpUser) &&
    EMAIL_REGEX.test(smtpUser) &&
    !isPlaceholder(smtpPass) &&
    !isPlaceholder(contactReceiver) &&
    EMAIL_REGEX.test(contactReceiver);

  const webhookConfigured =
    webhookUrl.startsWith('https://') &&
    webhookSecret.length >= 8 &&
    !isPlaceholder(contactReceiver) &&
    EMAIL_REGEX.test(contactReceiver);

  return {
    host: stripWrappingQuotes(source.HOST || '0.0.0.0') || '0.0.0.0',
    port: parseNumber(source.PORT, 5000),
    corsOrigins: corsOrigins.length > 0 ? corsOrigins : DEFAULT_ORIGINS,
    smtp: {
      host: smtpHost,
      port: smtpPort,
      secure: smtpSecure,
      user: smtpUser,
      pass: smtpPass,
      receiver: contactReceiver,
      configured: smtpConfigured,
      configIssues,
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
