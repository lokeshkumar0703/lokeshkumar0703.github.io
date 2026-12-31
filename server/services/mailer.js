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
      address: smtpConfig.user,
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

  if (code === 'EAUTH' || responseCode === 535 || responseCode === 534) {
    return {
      status: 502,
      code: 'SMTP_AUTH_ERROR',
      message:
        'Email service authentication failed. Please contact the site owner directly via email.',
    };
  }

  if (
    code === 'ETIMEDOUT' ||
    code === 'ECONNECTION' ||
    code === 'ESOCKET' ||
    code === 'ENOTFOUND'
  ) {
    return {
      status: 502,
      code: 'SMTP_CONNECTION_ERROR',
      message:
        'Could not connect to the email server right now. Please try again in a moment.',
    };
  }

  return {
    status: 502,
    code: 'EMAIL_DELIVERY_ERROR',
    message:
      'Failed to deliver your message right now. Please try again or email directly.',
  };
}

export function createGmailMailer(smtpConfig) {
  let transporter = null;

  function getTransporter() {
    if (!smtpConfig.configured) {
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

  return {
    isConfigured: () => smtpConfig.configured,
    async verify() {
      const transport = getTransporter();
      return transport.verify();
    },
    async sendContactEmail(payload) {
      const transport = getTransporter();
      const mailOptions = buildContactEmail(payload, smtpConfig);
      return transport.sendMail(mailOptions);
    },
  };
}
