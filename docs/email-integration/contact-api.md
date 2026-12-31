# Contact API Specification

**Implementation:** `server/app.js`, `server/utils/validation.js`, `server/services/mailer.js`  
**Default Local Base URL:** `http://127.0.0.1:5000` (proxied automatically at `/api/*` by Vite dev server)

---

## Endpoints

### 1. `GET /api/health`
Returns server liveness, whether email delivery is configured, and the active transport (`gmail-https-bridge`, `gmail-smtp`, or `unconfigured`) — never exposes credentials.

**Response (`200 OK`):**
```json
{
  "status": "ok",
  "smtpConfigured": true,
  "transport": "gmail-https-bridge"
}
```

---

### 2. `POST /api/contact`
Validates, sanitizes, rate-limits, and delivers a portfolio contact message via Gmail SMTP.

**Request Headers:**
- `Content-Type: application/json`

**Request Body (max `16kb`):**
```json
{
  "fullName": "Priya Sharma",
  "email": "priya@example.com",
  "subject": "Full-Stack Developer Role",
  "message": "Hi Lokesh, we reviewed your portfolio and would like to schedule an interview.",
  "website": ""
}
```

**Validation & Limits:**
- `fullName`: required, `2–100` chars; CR/LF & control bytes stripped.
- `email`: required, valid RFC-safe email format, max `254` chars; CR/LF rejected to prevent SMTP header injection.
- `subject`: required, `2–150` chars; CR/LF & control bytes stripped.
- `message`: required, `10–3000` chars; null bytes stripped, HTML escaped in HTML body.
- `website`: hidden honeypot field; if non-empty, request returns `200` silently without invoking SMTP.

---

### Email Payload Sent to Gmail Inbox
- **From:** `Portfolio Contact Form <SMTP_USER>` (immutable — visitors cannot spoof sender)
- **To:** `CONTACT_RECEIVER`
- **Reply-To:** `<Visitor Name> <Visitor Email>`
- **Subject:** `Portfolio Contact: [Visitor Subject]`
- **Plain-Text Body:**
  ```text
  New Portfolio Contact Message

  Name: [Visitor Name]
  Email: [Visitor Email]
  Subject: [Visitor Subject]

  Message:
  [Visitor Message]
  ```

---

### Response Codes

| HTTP Status | `code` | Meaning |
| ---: | --- | --- |
| `200` | *(none)* | Email accepted by Gmail SMTP (`{ "ok": true, "message": "..." }`). |
| `400` | `VALIDATION_ERROR` / `INVALID_JSON` | Missing/invalid fields; includes per-field `errors` map. |
| `403` | `CORS_FORBIDDEN` | Request `Origin` not in `CORS_ORIGIN` allowlist. |
| `429` | `RATE_LIMITED` | IP exceeded `RATE_LIMIT_MAX` requests within `RATE_LIMIT_WINDOW_MS`. |
| `502` | `SMTP_AUTH_ERROR` / `SMTP_CONNECTION_ERROR` / `EMAIL_DELIVERY_ERROR` | Gmail SMTP authentication, TLS/connection, or delivery failure (credentials never leaked). |
| `503` | `SMTP_NOT_CONFIGURED` | `.env` SMTP credentials are missing or still placeholders. |

---

### Security Controls Implemented
- **Helmet** HTTP security headers & `x-powered-by` disabled.
- **Strict CORS allowlist** via `CORS_ORIGIN`.
- **Payload size cap** (`express.json({ limit: '16kb' })`).
- **Rate limiting** (`express-rate-limit`, standard `RateLimit-*` headers).
- **Honeypot spam protection** (`website` hidden field) + frontend `8s` post-success cooldown & in-flight submit lock.
- **Header injection & XSS prevention** (CR/LF rejection/stripping on headers; HTML entity escaping on HTML email body).
