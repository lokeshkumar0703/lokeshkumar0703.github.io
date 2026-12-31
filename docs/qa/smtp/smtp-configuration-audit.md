# SMTP Configuration Audit

**Audit Date:** 2026-12-31  
**Workspace:** `e:\portfolio-new`  
**Backend Stack:** Node.js + Express (`server/app.js`, `server/index.js`), Nodemailer `^11.4.1` (`server/services/mailer.js`), `dotenv` (`server/config/env.js`)  
**Frontend Integration:** `src/sections/ContactSection.tsx` (`POST /api/contact`, Vite `/api` proxy in dev, `VITE_API_BASE_URL` in production)

---

## 1. Architecture Summary

- **Single unified Express backend** (`server/app.js`) exposing:
  - `GET /api/health` — returns `{ status: "ok", smtpConfigured, transport }` without exposing credentials.
  - `POST /api/contact` — validates, sanitizes, rate-limits, filters honeypot spam, and dispatches email.
- **Dual delivery transport (`server/services/mailer.js`):**
  1. **Local / Non-blocked SMTP hosts (`gmail-smtp`):** Nodemailer connected to `smtp.gmail.com:587` with `secure: false`, `requireTLS: true`, `minVersion: 'TLSv1.2'`, `rejectUnauthorized: true`.
  2. **Render Free Tier Production (`gmail-https-bridge`):** HTTPS bridge (`server/google-apps-script/Code.gs`) over port `443` because Render Free Web Services block outbound TCP SMTP ports (`25`, `465`, `587`).

---

## 2. Environment Variable Audit (`server/config/env.js`)

| Variable | Expected Value / Format | Local `.env` Status | Render Production Status | Notes |
| --- | --- | --- | --- | --- |
| `SMTP_HOST` | `smtp.gmail.com` | **PASS** (`smtp.gmail.com`) | **PASS** (`render.yaml`) | Verified via DNS & STARTTLS probe. |
| `SMTP_PORT` | `587` | **PASS** (`587`) | **PASS** (`render.yaml`) | Enforces STARTTLS (`requireTLS: true`). |
| `SMTP_SECURE` | `false` | **PASS** (`false`) | **PASS** (`render.yaml`) | Port `587` + `secure: true` mismatch now flagged in `configIssues`. |
| `SMTP_USER` | Valid Gmail address | **PASS** (`lokeshkumar93605@gmail.com`) | **PASS** (configured) | Validated against RFC-safe `EMAIL_REGEX`; fixed as `From` sender. |
| `SMTP_PASS` | 16-char Google App Password | **PASS** (redacted; 16 chars, auth verified) | Configured (unused when HTTPS bridge active) | Spaces and wrapping quotes automatically stripped by `loadServerEnv()`. |
| `CONTACT_RECEIVER` | Valid destination email | **PASS** (`lokeshkumar93605@gmail.com`) | Confirmed by owner (`lokeshkumar93605@gmail.com`) | Validated against `EMAIL_REGEX`. |
| `CORS_ORIGIN` | Allowed frontend origin(s) | **PASS** (localhost/127.0.0.1 defaults) | **PASS** (`https://lokeshkumar0703.github.io`) | Verified live: untrusted origins return `403 CORS_FORBIDDEN`. |
| `GMAIL_WEBHOOK_URL` | `https://script.google.com/macros/s/.../exec` | Not set locally (uses SMTP) | **PASS** (verified `200 OK` JSON with Node `fetch`) | Used on Render Free Tier to bypass blocked outbound SMTP ports. |
| `GMAIL_WEBHOOK_SECRET` | Shared secret (`>= 8` chars) | Not set locally | **PASS** (matched `WEBHOOK_SECRET` in Apps Script) | Never logged or exposed to frontend. |

---

## 3. Hardening Improvements Applied During Audit

1. **Wrapping quote & whitespace stripping (`server/config/env.js`):** Prevents silent failures when `.env` or cloud dashboards contain accidental surrounding quotes or spaces inside `SMTP_PASS` (Google displays App Passwords in 4-character space-separated groups).
2. **Email format & TLS/port consistency checks (`server/config/env.js`):** Flags invalid `SMTP_USER`/`CONTACT_RECEIVER` addresses, non-16-character Gmail App Passwords, and `SMTP_PORT=587` + `SMTP_SECURE=true` misconfigurations in `env.smtp.configIssues`.
3. **Startup transport logging (`server/index.js`):** Reports active transport (`gmail-https-bridge`, `gmail-smtp`, or `none`) clearly without leaking secrets.
