# Email Delivery Verification

**Target Recipient Inbox:** `lokeshkumar93605@gmail.com`  
**Fixed Sender (`From`):** `Portfolio Contact Form <lokeshkumar93605@gmail.com>` (controlled exclusively by server config — visitors cannot spoof sender)

---

## 1. Local Gmail SMTP Verification (Nodemailer STARTTLS `587`)

| Check | Status | Evidence |
| --- | --- | --- |
| Live 5-Stage Diagnostics (`node server/verifySmtp.js`) | **PASS** | DNS (`2404:6800:4000:1027::6c`), TCP `220`, STARTTLS `TLSv1.3` authorized, `AUTH` passed, `transporter.verify()` passed. |
| Live SMTP Acceptance (`node server/verifySmtp.js --send-test`) | **PASS** | Accepted by `smtp.gmail.com` with `messageId: <3ae18234-5a67-20ac-128d-02da7fe1a97c@gmail.com>`. |
| Email Format Verification (`buildContactEmail`) | **PASS** | Verified exact subject (`Portfolio Contact: [Subject]`), plain-text body, escaped HTML body, fixed `From`, and visitor `Reply-To`. |
| Duplicate Prevention | **PASS** | Single `sendMail()` call per valid submission; frontend double-click lock + 8s cooldown + backend rate limiter. |

> [!NOTE]
> Per QA standards, SMTP `250 OK` acceptance from `sendMail()` confirms Gmail's SMTP server accepted the message; actual inbox placement is verified separately via user confirmation.

---

## 2. Google Apps Script Gmail Bridge Verification (Production Render Free Tier)

| Check | Status | Evidence |
| --- | --- | --- |
| Render `/api/health` active transport | **PASS** | Live `200 OK`: `{"status":"ok","smtpConfigured":true,"transport":"gmail-https-bridge"}`. |
| Apps Script Web App reachability (`POST` via Node `fetch`) | **PASS** | Live `200 OK` JSON response from `/exec` deployment (`Who has access: Anyone`). |
| Apps Script `MailApp.sendEmail()` Inbox Delivery (`testSend()`) | **CONFIRMED BY USER** | `Execution completed` at `2026-12-31 2:23:38 PM`; owner confirmed `"Apps Script Test"` arrived in `lokeshkumar93605@gmail.com`. |
| End-to-End Live Form Submission (`https://lokeshkumar0703.github.io/#contact` → Render → Apps Script → Gmail Inbox) | **PENDING FINAL RETEST** | Earlier test at `2:20 PM` logged `rawCode: 'GMAIL_SEND_ERROR'` prior to `testSend()` and prior to redacted `detail` logging (`server/app.js`). Requires `git push` + one live form test and inbox confirmation by owner. |
