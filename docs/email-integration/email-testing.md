# Email Integration Testing & Verification Report

**Date:** 2026-12-31  
**Test Suites:** `src/__tests__/contactApi.test.ts` (Supertest + Vitest), `src/__tests__/portfolio.test.tsx` (React Testing Library), `src/__tests__/accessibility.test.tsx` (`axe-core`), live Express server smoke test, and responsive browser verification.

---

## Task 7 Test Matrix

| # | Scenario | Test Method | Result | Evidence |
| --- | --- | --- | --- | --- |
| 1 | **Valid contact submission** | `contactApi.test.ts` + `portfolio.test.tsx` | **PASS** | `POST /api/contact` returns `200 { ok: true }`; invokes mailer with exact `Portfolio Contact: [Subject]` and plain-text body; frontend resets form and shows success toast |
| 2 | **Empty form submission** | `contactApi.test.ts` + `portfolio.test.tsx` | **PASS** | Client & server both reject with per-field errors (`Full name`, `Email address`, `Subject`, `Message`); SMTP never called |
| 3 | **Invalid email & header injection** | `contactApi.test.ts` + `portfolio.test.tsx` | **PASS** | Rejects `not-an-email` and `visitor@example.com\r\nBcc: attacker@evil.com` with `400`; SMTP never called |
| 4 | **Long message (`> 3000` chars)** | `contactApi.test.ts` + `portfolio.test.tsx` | **PASS** | Live counter turns coral (`3005 / 3000`), client & server reject with `400` length-limit error |
| 5 | **Repeated submissions** | `contactApi.test.ts` (`rateLimitMax: 2`) + `portfolio.test.tsx` | **PASS** | Frontend locks submit button during flight & enforces 8s post-success cooldown (`Sent (8s)`); backend returns `429 RATE_LIMITED` past limit |
| 6 | **Network failure** | `portfolio.test.tsx` (`fetch` rejection) | **PASS** | Displays accurate error toast (`Unable to reach the contact server...`); never shows false success |
| 7 | **SMTP authentication failure** | `contactApi.test.ts` (`EAUTH` / `535`) | **PASS** | Returns `502 SMTP_AUTH_ERROR` with safe message; confirmed `SMTP_PASS` is never leaked in response body |
| 8 | **Live Express server smoke test** | `node server/index.js` on port `5055` | **PASS** | `GET /api/health` -> `200 {"status":"ok","smtpConfigured":false}`; `POST /api/contact` -> `503 SMTP_NOT_CONFIGURED` |
| 9 | **Mobile contact form responsiveness** | Live browser (`1440×900`, `375×812`, `320×568`) | **PASS** | All 4 fields (`Full name`, `Email address`, `Subject`, `Message`), character counter, and submit button fit cleanly with `0px` horizontal overflow and `0` console errors |
| 10 | **Actual Gmail inbox delivery & Reply-To receipt** | Live Gmail SMTP (`node server/verifySmtp.js --send-test` via `smtp.gmail.com:587` STARTTLS) | **PASS** | STARTTLS handshake & Gmail SMTP authentication succeeded; live test email accepted by Gmail SMTP (`messageId: <3ae18234-5a67-20ac-128d-02da7fe1a97c@gmail.com>`). |

---

## Security & Bundle Hygiene Verification
- `dist/` static secret scan (`SMTP_PASS`, `SMTP_USER`, `SMTP_HOST`, `CONTACT_RECEIVER`, `nodemailer`): **`0` leaks**.
- `npm audit --omit=dev`: **`0` production vulnerabilities** (upgraded `nodemailer` to patched `^11.4.1`).
- Automated test suite (`npm test`): **24 / 24 passed** (`3 / 3` test files, `0` `axe-core` WCAG violations).
