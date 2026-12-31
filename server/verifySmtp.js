import { loadServerEnv } from './config/env.js';
import { classifySmtpError, createGmailMailer } from './services/mailer.js';

const env = loadServerEnv();
const sendLiveTest = process.argv.includes('--send-test');

if (!env.smtp.configured) {
  console.error(
    '[verify:smtp] SMTP credentials are not configured in .env.\n' +
      'Copy .env.example to .env and set SMTP_USER, SMTP_PASS (Gmail App Password), and CONTACT_RECEIVER.'
  );
  process.exit(1);
}

const mailer = createGmailMailer(env.smtp);

try {
  console.log(
    `[verify:smtp] Verifying STARTTLS connection to ${env.smtp.host}:${env.smtp.port} (secure=${env.smtp.secure})...`
  );
  await mailer.verify();
  console.log('[verify:smtp] PASS — Gmail SMTP authentication and TLS handshake succeeded.');

  if (sendLiveTest) {
    console.log('[verify:smtp] Sending live verification email to CONTACT_RECEIVER...');
    const info = await mailer.sendContactEmail({
      fullName: 'Portfolio SMTP Verification',
      email: env.smtp.user,
      subject: 'Gmail SMTP Live Delivery Test',
      message:
        'This automated test message confirms your portfolio Express + Nodemailer Gmail SMTP integration is working end to end.',
    });
    console.log(`[verify:smtp] PASS — Test email accepted by Gmail SMTP (messageId: ${info.messageId}).`);
    console.log('[verify:smtp] Check your Gmail inbox and verify the Reply-To header.');
  } else {
    console.log('[verify:smtp] Tip: Run `node server/verifySmtp.js --send-test` to send a live test email to your inbox.');
  }
} catch (err) {
  const classified = classifySmtpError(err);
  console.error(`[verify:smtp] FAIL (${classified.code}): ${classified.message}`);
  if (classified.code === 'SMTP_AUTH_ERROR') {
    console.error(
      `[verify:smtp] Safe diagnostics (password hidden): SMTP_USER="${env.smtp.user}", SMTP_PASS length=${env.smtp.pass.length} (Gmail App Passwords are 16 letters).`
    );
    console.error(
      '[verify:smtp] Checklist:\n' +
        '  1. Use a 16-character Google App Password (https://myaccount.google.com/apppasswords), NOT your regular Gmail password.\n' +
        '  2. Confirm 2-Step Verification is enabled on the exact same account as SMTP_USER.\n' +
        '  3. Ensure there are no angle brackets or extra characters around SMTP_PASS in .env.'
    );
  }
  process.exit(1);
}
