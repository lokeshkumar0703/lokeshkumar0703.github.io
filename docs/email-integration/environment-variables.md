# Environment Variables Reference

All runtime secrets are stored exclusively in `.env` (git-ignored) and loaded server-side by `server/config/env.js`.

---

## Backend Variables (Server-Only — Never Exposed to Browser)

| Variable | Required | Default | Description |
| --- | --- | --- | --- |
| `PORT` | No | `5000` | Port on which the Express Contact API listens (`127.0.0.1`). |
| `CORS_ORIGIN` | Yes (prod) | `http://127.0.0.1:5173,http://localhost:5173,http://127.0.0.1:4173,http://localhost:4173` | Comma-separated allowlist of frontend origins permitted to call `POST /api/contact`. |
| `SMTP_HOST` | Yes | `smtp.gmail.com` | SMTP server hostname. |
| `SMTP_PORT` | Yes | `587` | SMTP port (`587` for STARTTLS, `465` for implicit TLS). |
| `SMTP_SECURE` | Yes | `false` | Set `false` for STARTTLS on port `587` (`requireTLS: true` is enforced automatically). |
| `SMTP_USER` | Yes (SMTP mode) | *(none)* | Your Gmail address used for SMTP authentication and as the fixed `From` sender. |
| `SMTP_PASS` | Yes (SMTP mode) | *(none)* | 16-character Google App Password (never your regular Google password). |
| `CONTACT_RECEIVER` | Yes | Falls back to `SMTP_USER` | Destination Gmail address that receives submitted portfolio messages. |
| `GMAIL_WEBHOOK_URL` | Optional (Render Free) | *(none)* | HTTPS Google Apps Script Web App `/exec` URL (`server/google-apps-script/Code.gs`) used instead of TCP port `587` on cloud hosts that block outbound SMTP. |
| `GMAIL_WEBHOOK_SECRET` | Optional (Render Free) | *(none)* | Shared secret matching `WEBHOOK_SECRET` in Apps Script Properties to authenticate webhook delivery requests. |
| `RATE_LIMIT_WINDOW_MS` | No | `900000` (15 min) | Sliding window duration in milliseconds for `POST /api/contact` rate limiting. |
| `RATE_LIMIT_MAX` | No | `5` | Maximum submissions allowed per IP per rate-limit window. |

---

## Frontend Variables (Public — Compiled into Static Bundle)

| Variable | Required | Default | Description |
| --- | --- | --- | --- |
| `VITE_API_BASE_URL` | No | `""` (empty) | Leave empty when using Vite's `/api` dev proxy or same-origin deployment. Set to your backend origin (e.g. `https://api.yourdomain.com`) if frontend and backend are hosted on separate domains. |

---

## Security Rules
1. `.env`, `.env.local`, and `.env.*.local` are listed in `.gitignore` and must never be committed to version control.
2. Never prefix `SMTP_USER`, `SMTP_PASS`, or `CONTACT_RECEIVER` with `VITE_` — Vite only exposes `VITE_*` variables to client bundles.
3. Static bundle scanning confirmed **zero** occurrences of `SMTP_PASS`, `SMTP_USER`, `SMTP_HOST`, `CONTACT_RECEIVER`, or `nodemailer` inside `dist/`.
