# Contact & SMTP Security Audit

**Audit Date:** 2026-12-31  
**Scope:** `.env`, `.gitignore`, Git commit history, `dist/` bundle, Express API (`server/app.js`, `server/utils/validation.js`, `server/services/mailer.js`), `server/google-apps-script/Code.gs`, and production Render endpoint.

---

## Security Control Checklist

| Security Domain | Result | Verification Evidence |
| --- | --- | --- |
| **`.env` Protection & `.gitignore`** | **PASS** | `git check-ignore -v .env` confirms `.gitignore:3:.env`; `.env.local` and `.env.*.local` also ignored. |
| **Git Commit History Secret Scan** | **PASS** | `git log --all --full-history -- .env .env.local` returned **0 commits** — `.env` was never committed to Git. |
| **Frontend Bundle Secret Scan (`dist/`)** | **PASS** | Static scan of all files in `dist/` for `SMTP_PASS`, `SMTP_USER`, `SMTP_HOST`, `CONTACT_RECEIVER`, `GMAIL_WEBHOOK_SECRET`, `GMAIL_WEBHOOK_URL`, `nodemailer` returned **0 matches (`[]`)**. |
| **Dependency Vulnerabilities** | **PASS** | `npm audit --omit=dev` reported **0 vulnerabilities** (`nodemailer` upgraded to `^11.4.1`). |
| **CORS Restrictions** | **PASS** | Verified in unit tests AND live production: `POST https://lokesh-portfolio-contact-api.onrender.com/api/contact` with `Origin: https://evil-untrusted-origin.example` returned **`403 CORS_FORBIDDEN`**. |
| **API Input Validation & Size Cap** | **PASS** | `express.json({ limit: '16kb' })`; strict field lengths (`fullName` 2–100, `email` <=254, `subject` 2–150, `message` 10–3000); verified live (`400 VALIDATION_ERROR`). |
| **SMTP Header Injection Prevention** | **PASS** | `validateContactPayload()` rejects `\r`, `\n`, `\0` in `email` and strips CR/LF/null bytes in `fullName` and `subject`. Tested with `visitor@example.com\r\nBcc: attacker@evil.com` → `400`. |
| **Email Spoofing Prevention** | **PASS** | `From` is hardcoded to `SMTP_USER` (`Portfolio Contact Form`); visitor email is strictly isolated to `Reply-To`. |
| **HTML / XSS Injection Prevention** | **PASS** | `escapeHtml()` encodes `&`, `<`, `>`, `"`, `'` on `fullName`, `email`, `subject`, and `message` in the HTML email body. Verified `<script>alert(1)</script>` is escaped to `&lt;script&gt;...`. |
| **Spam Protection** | **PASS** | Hidden honeypot field (`website`, `tabIndex=-1`, `aria-hidden="true"`) silently drops bot submissions without invoking SMTP. |
| **Rate Limiting** | **PASS** | `express-rate-limit` (`5` requests / `15 min` per IP, `trust proxy: 1` for Render) + frontend in-flight lock + 8s post-success cooldown. |
| **HTTP Security Headers** | **PASS** | `helmet()` enabled and `x-powered-by` disabled (`app.disable('x-powered-by')`). |
| **TLS Verification Integrity** | **PASS** | `requireTLS: true`, `minVersion: 'TLSv1.2'`, `rejectUnauthorized: true` — TLS certificate verification is never disabled. |
| **Log Sanitization** | **PASS** | `server/app.js` omits `detail` completely on `SMTP_AUTH_ERROR` and scrubs `env.smtp.pass` and `env.gmailWebhook.secret` from error detail strings before logging. |

---

## Credential Hygiene Advisory (`SMTP-007`)

- **No secrets were ever committed to Git or exposed in frontend code.**
- During troubleshooting, the `WEBHOOK_SECRET` field appeared briefly in a private chat screenshot (`media_1798704769379_7bc0e3f1.jpg`). As defense-in-depth best practice, rotate `WEBHOOK_SECRET` / `GMAIL_WEBHOOK_SECRET` once live testing is complete using:
  ```bash
  node -e "console.log(require('crypto').randomBytes(24).toString('hex'))"
  ```
