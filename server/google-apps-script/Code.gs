/**
 * Google Apps Script Web App — Secure HTTPS Gmail Bridge for Portfolio Contact API
 *
 * Setup (2 minutes):
 * 1. Open https://script.google.com/home/start -> Click "New project" (signed into lokeshkumar93605@gmail.com).
 * 2. Replace the default code in Code.gs with this entire file and Save.
 * 3. Go to Project Settings (gear icon) -> Script Properties -> Add script property:
 *      Property: WEBHOOK_SECRET
 *      Value:    <any strong random secret string, e.g. 24+ characters>
 * 4. Click Deploy -> New deployment -> Select type: "Web app":
 *      - Execute as: Me (lokeshkumar93605@gmail.com)
 *      - Who has access: Anyone
 *    Click Deploy, authorize Gmail permission, and copy the Web app URL (ends in /exec).
 * 5. In Render (lokesh-portfolio-contact-api -> Environment), add:
 *      GMAIL_WEBHOOK_URL    = <copied /exec URL>
 *      GMAIL_WEBHOOK_SECRET = <same WEBHOOK_SECRET value>
 */

function doPost(e) {
  try {
    var raw = e && e.postData && e.postData.contents ? e.postData.contents : '{}';
    var payload = JSON.parse(raw);

    var expectedSecret = PropertiesService.getScriptProperties().getProperty('WEBHOOK_SECRET');
    if (!expectedSecret || payload.secret !== expectedSecret) {
      return jsonResponse({ ok: false, code: 'UNAUTHORIZED', message: 'Invalid webhook secret.' });
    }

    var to = String(payload.to || '').trim();
    var subject = String(payload.subject || '').trim();
    var text = String(payload.text || '').trim();
    var html = String(payload.html || '').trim();
    var replyTo = String(payload.replyTo || '').trim();
    var senderName = String(payload.fromName || 'Portfolio Contact Form').trim();

    if (!to || !subject || !text) {
      return jsonResponse({ ok: false, code: 'BAD_REQUEST', message: 'Missing required email fields.' });
    }

    var mailOptions = {
      to: to,
      subject: subject,
      body: text,
      name: senderName,
    };
    if (html) {
      mailOptions.htmlBody = html;
    }
    if (replyTo) {
      mailOptions.replyTo = replyTo;
    }

    MailApp.sendEmail(mailOptions);

    return jsonResponse({ ok: true, message: 'Email delivered via Gmail.' });
  } catch (err) {
    return jsonResponse({
      ok: false,
      code: 'GMAIL_SEND_ERROR',
      message: err && err.message ? String(err.message) : 'Failed to send email.',
    });
  }
}

function jsonResponse(obj) {
  return ContentService.createTextOutput(JSON.stringify(obj)).setMimeType(
    ContentService.MimeType.JSON
  );
}
