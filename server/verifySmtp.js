import { loadServerEnv } from './config/env.js';
import { classifySmtpError, createGmailMailer } from './services/mailer.js';
import { formatDiagnosticReport, runSmtpDiagnostics } from './services/smtpDiagnostics.js';

const env = loadServerEnv();
const sendLiveTest = process.argv.includes('--send-test');
const outputJson = process.argv.includes('--json');

const report = await runSmtpDiagnostics(env.smtp);

if (outputJson) {
  console.log(JSON.stringify(report, null, 2));
} else {
  console.log(formatDiagnosticReport(report));
}

if (!report.passed) {
  if (report.steps.authentication.errorCode === 'EAUTH') {
    console.error(
      '\n[verify:smtp] Checklist (credentials redacted):\n' +
        '  1. Use a 16-character Google App Password (https://myaccount.google.com/apppasswords), NOT your regular Gmail password.\n' +
        '  2. Confirm 2-Step Verification is enabled on the exact same account as SMTP_USER.\n' +
        '  3. Ensure there are no extra quotes or invalid characters around SMTP_PASS in .env.'
    );
  }
  process.exit(1);
}

if (sendLiveTest) {
  const mailer = createGmailMailer(env.smtp);
  try {
    console.log('\n[verify:smtp] Sending authorized live verification email to CONTACT_RECEIVER...');
    const info = await mailer.sendContactEmail({
      fullName: 'Portfolio SMTP Verification',
      email: 'qa-reply-check@example.com',
      subject: 'Gmail SMTP Live Delivery & Reply-To Verification',
      message:
        'This single authorized test message validates recipient, sender lock, formatting, and Reply-To header for the portfolio Gmail SMTP integration.',
    });
    console.log(
      `[verify:smtp] PASS — Test email accepted by Gmail SMTP (messageId: ${info.messageId}).`
    );
    console.log(
      '[verify:smtp] Note: SMTP acceptance confirms Gmail received the message; confirm actual inbox receipt & Reply-To header directly in Gmail.'
    );
  } catch (err) {
    const classified = classifySmtpError(err);
    console.error(`[verify:smtp] FAIL (${classified.code}): ${classified.message}`);
    process.exit(1);
  }
} else if (!outputJson) {
  console.log(
    '\n[verify:smtp] Tip: Run `node server/verifySmtp.js --send-test` to send one authorized live verification email.'
  );
}
