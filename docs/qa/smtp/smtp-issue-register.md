# SMTP & Contact Integration Issue Register

---

### Issue ID: SMTP-001
**Title:** Gmail SMTP authentication failure (`EAUTH`) caused by regular password / whitespace in `SMTP_PASS`  
**Severity:** Critical  
**Error Code:** `EAUTH` (`535`)  
**Environment:** Local development (`e:\portfolio-new\.env`)  
**Root Cause:** Google blocks standard account passwords on SMTP port `587`, and Google's App Password UI displays passwords in 4-character space-separated groups.  
**Fix Applied:** Updated `server/config/env.js` to strip whitespace and accidental surrounding quotes from `SMTP_PASS` safely and guided creation of a 16-character Google App Password with 2-Step Verification enabled.  
**Test Executed:** `node server/verifySmtp.js` and `node server/verifySmtp.js --send-test`  
**Retest Result:** PASS (`Authentication: PASS`, `Transport Verification: PASS`, live test accepted with `messageId: <3ae18234-5a67-20ac-128d-02da7fe1a97c@gmail.com>`).  
**Evidence:** Local `verifySmtp.js` output (`exit=0`, TLSv1.3 authorized).  
**Status:** Fixed

---

### Issue ID: SMTP-002
**Title:** Render Free Tier blocks outbound SMTP ports (`25`, `465`, `587`)  
**Severity:** Critical  
**Error Code:** `ETIMEDOUT` / `ECONNECTION` / `EMAIL_DELIVERY_ERROR`  
**Environment:** Production (`https://lokesh-portfolio-contact-api.onrender.com`)  
**Root Cause:** Render's Free Web Service egress firewall blocks outbound TCP SMTP ports `25`, `465`, and `587`, causing Nodemailer Gmail SMTP connections to fail even when identical credentials work locally.  
**Fix Applied:** Implemented an optional HTTPS port-`443` Google Apps Script Gmail Bridge (`server/google-apps-script/Code.gs`, `server/services/mailer.js`, `server/config/env.js`, `render.yaml`) secured by a shared secret (`GMAIL_WEBHOOK_SECRET` / `WEBHOOK_SECRET`), preserving Nodemailer Gmail SMTP for local dev and non-blocked hosts.  
**Test Executed:** `src/__tests__/contactApi.test.ts` (webhook delivery + invalid secret rejection) and live `GET https://lokesh-portfolio-contact-api.onrender.com/api/health`.  
**Retest Result:** PASS for transport routing (`{"status":"ok","smtpConfigured":true,"transport":"gmail-https-bridge"}`).  
**Evidence:** Live `/api/health` HTTP `200` + 2 unit tests passing.  
**Status:** Fixed

---

### Issue ID: SMTP-003
**Title:** Incomplete SMTP error classification (`EENVELOPE`, TLS certificate errors, and `421` rate limits fell through to generic error)  
**Severity:** Medium  
**Error Code:** `EENVELOPE`, `UNABLE_TO_VERIFY_LEAF_SIGNATURE`, `421`  
**Environment:** Local & Production (`server/services/mailer.js`)  
**Root Cause:** `classifySmtpError()` only explicitly mapped `EAUTH` and socket/connection errors, collapsing envelope rejections (`550`/`553`), TLS certificate failures, and Gmail `421` temporary throttling into generic `EMAIL_DELIVERY_ERROR`.  
**Fix Applied:** Expanded `classifySmtpError()` in `server/services/mailer.js` to classify `SMTP_TLS_ERROR`, `SMTP_RATE_LIMITED` (`503`), and `SMTP_ENVELOPE_ERROR` (`502`) cleanly without exposing internal details to clients.  
**Test Executed:** `src/__tests__/contactApi.test.ts` (`classifies ETIMEDOUT, EENVELOPE, TLS cert errors, and Gmail 421 rate limits safely`).  
**Retest Result:** PASS  
**Evidence:** Vitest `contactApi.test.ts` (`16 / 16` passed).  
**Status:** Fixed

---

### Issue ID: SMTP-004
**Title:** Lack of 5-stage programmatic SMTP diagnostic runner and `.env` format validation  
**Severity:** Medium  
**Error Code:** `N/A` (Observability / Config Audit gap)  
**Environment:** Local & Production (`server/verifySmtp.js`, `server/config/env.js`)  
**Root Cause:** `server/verifySmtp.js` only called `transporter.verify()`, without isolating DNS lookup, TCP connectivity, STARTTLS negotiation, or flagging invalid email syntax / port-TLS mismatches.  
**Fix Applied:** Created `server/services/smtpDiagnostics.js` (`runSmtpDiagnostics`, `formatDiagnosticReport`), upgraded `server/verifySmtp.js`, and added RFC-safe email and port/secure validation in `server/config/env.js`.  
**Test Executed:** `node server/verifySmtp.js` (live) and `src/__tests__/contactApi.test.ts` (mocked failure paths).  
**Retest Result:** PASS  
**Evidence:** Live 5-stage `SMTP DIAGNOSTIC REPORT` all `PASS` + unit tests passing.  
**Status:** Fixed

---

### Issue ID: SMTP-005
**Title:** Server-side delivery error logs lacked Google Apps Script exception detail (and needed secret redaction)  
**Severity:** High  
**Error Code:** `GMAIL_SEND_ERROR`  
**Environment:** Production (`server/app.js`, Render logs)  
**Root Cause:** `server/app.js` logged only `{ code, rawCode, responseCode }`, hiding the safe exception reason returned by `Code.gs` when `MailApp.sendEmail()` failed on Render (`2026-12-31 02:19:20 PM` & `02:20:04 PM`), while logging raw `err.message` on `EAUTH` could risk printing credentials.  
**Fix Applied:** Updated `server/app.js` to log a sanitized `detail` field (omitted completely on `SMTP_AUTH_ERROR`, redacted against `env.smtp.pass` and `env.gmailWebhook.secret`, truncated to 240 chars). Also hardened `server/google-apps-script/Code.gs` to omit undefined optional keys before calling `MailApp.sendEmail(mailOptions)`.  
**Test Executed:** `src/__tests__/contactApi.test.ts` verified `detail: undefined` on `EAUTH` and `UNAUTHORIZED`, and clean `detail` on `ETIMEDOUT`.  
**Retest Result:** PASS (locally tested; awaiting `git push` to Render to capture the live `GMAIL_SEND_ERROR` detail if it still occurs after `testSend()` authorization).  
**Evidence:** Vitest stderr verification showing `detail: undefined` for auth errors.  
**Status:** Fixed (code committed; production retest pending `git push`)

---

### Issue ID: SMTP-006
**Title:** Production Render → Apps Script `doPost` returned `GMAIL_SEND_ERROR` during `02:19–02:20 PM` test  
**Severity:** High  
**Error Code:** `GMAIL_SEND_ERROR`  
**Environment:** Production (`https://lokesh-portfolio-contact-api.onrender.com` → Google Apps Script deployment)  
**Root Cause:** Under active confirmation: `MailApp.sendEmail` succeeded cleanly when tested directly via `testSend()` at `02:23:38 PM` (and email arrived in `lokeshkumar93605@gmail.com`), and `CONTACT_RECEIVER` was confirmed exact. The earlier `02:19–02:20 PM` failure occurred *before* `testSend()` ran and *before* diagnostic `detail` logging (`server/app.js`) was pushed to Render. Additionally, `Code.gs` passed `{ htmlBody: html || undefined, replyTo: replyTo || undefined }` which has now been hardened to build `mailOptions` without undefined properties.  
**Fix Applied:** Hardened `server/google-apps-script/Code.gs` + added redacted `detail` logging in `server/app.js` so pushing to Render and re-testing will either succeed immediately (if `MailApp` scope was unlocked by `testSend()`) or print Google's exact 1-line exception string in Render Logs.  
**Test Executed:** Live `testSend()` in Apps Script (`PASS`, inbox receipt confirmed by owner); awaiting post-push live submission from `https://lokeshkumar0703.github.io/#contact`.  
**Retest Result:** Pending live submission after `git push`  
**Evidence:** Render log at `02:20:04 PM` (`rawCode: 'GMAIL_SEND_ERROR'`) vs Apps Script `testSend()` `Execution completed` at `02:23:38 PM`.  
**Status:** Pending (requires user `git push` & live form retest)

---

### Issue ID: SMTP-007
**Title:** `WEBHOOK_SECRET` value appeared in a user-uploaded Apps Script screenshot during troubleshooting  
**Severity:** Medium (Security Hygiene)  
**Error Code:** `N/A`  
**Environment:** Production (`Apps Script Script Properties` & `Render Environment`)  
**Root Cause:** Screenshot `media_1798704769379_7bc0e3f1.jpg` captured the `WEBHOOK_SECRET` field while confirming configuration. (It was NEVER committed to Git or exposed in source code or `dist/`.)  
**Fix Applied:** Documented credential rotation recommendation — generate a fresh secret locally via `node -e "console.log(require('crypto').randomBytes(24).toString('hex'))"` and update both Apps Script `WEBHOOK_SECRET` and Render `GMAIL_WEBHOOK_SECRET`.  
**Test Executed:** Git history scan confirmed `0` secrets committed in repo.  
**Retest Result:** N/A (user action recommended)  
**Evidence:** `git log --all --full-history -- .env .env.local` returned empty; `dist/` scan returned `[]`.  
**Status:** Pending (optional secret rotation by owner)
