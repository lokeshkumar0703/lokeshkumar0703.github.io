# SMTP Diagnostic Report

**Executed Command:** `node server/verifySmtp.js`  
**Diagnostic Engine:** `server/services/smtpDiagnostics.js` (`runSmtpDiagnostics` + `formatDiagnosticReport`)  
**Execution Date:** 2026-12-31 (Local Windows 11 environment, Node.js ESM)

---

## 1. Live Local SMTP Diagnostic Output

```text
SMTP DIAGNOSTIC REPORT
Target: smtp.gmail.com:587 (secure=false)

DNS Resolution: PASS — Resolved smtp.gmail.com -> 2404:6800:4000:1027::6c (IPv6)
SMTP Connection: PASS — Connected to smtp.gmail.com:587 (220 smtp.gmail.com ESMTP d2e1a72fcca58-8f24626cba8sm26923156b3a.)
TLS Negotiation: PASS — Verified STARTTLS (TLSv1.3, certificate authorized)
Authentication: PASS — Authenticated as lokeshkumar93605@gmail.com (App Password redacted).
Transport Verification: PASS — Nodemailer transporter.verify() succeeded — server ready to accept mail.
```

---

## 2. Stage-by-Stage Verification Summary

| Diagnostic Stage | Mechanism | Local Result | Production (Render Free Tier) Result |
| --- | --- | --- | --- |
| 1. DNS Resolution | `dns.promises.lookup('smtp.gmail.com')` | **PASS** (`2404:6800:4000:1027::6c`) | N/A (HTTPS bridge active) |
| 2. SMTP Connection (TCP + 220 Banner) | `net.createConnection` on port `587` | **PASS** (`220 smtp.gmail.com ESMTP`) | **BLOCKED BY HOST** (Render Free Tier blocks outbound TCP ports `25`, `465`, `587`) |
| 3. TLS Negotiation (STARTTLS) | `EHLO` → `STARTTLS` → `tls.connect` (`minVersion: TLSv1.2`, `rejectUnauthorized: true`) | **PASS** (`TLSv1.3`, cert authorized) | **PASS via HTTPS (`443`)** when using Apps Script bridge |
| 4. SMTP Authentication | Nodemailer `transporter.verify()` (`AUTH`) | **PASS** (`lokeshkumar93605@gmail.com`) | Shared secret (`WEBHOOK_SECRET`) matched (`200 OK` JSON from `doPost`) |
| 5. Transport Verification | Nodemailer readiness check | **PASS** | `GET /api/health` → `200 {"status":"ok","smtpConfigured":true,"transport":"gmail-https-bridge"}` |

---

## 3. Unit-Tested Failure Path Coverage (`src/__tests__/contactApi.test.ts`)

In addition to the live `PASS` run above, `runSmtpDiagnostics()` and `classifySmtpError()` were verified against mocked failures:
- `ENOTFOUND` (DNS failure)
- `ETIMEDOUT` / `ECONNECTION` / `ESOCKET` (network/firewall block)
- `UNABLE_TO_VERIFY_LEAF_SIGNATURE` / `CERT_HAS_EXPIRED` (TLS certificate errors)
- `EAUTH` (`535`) / `UNAUTHORIZED` (invalid credentials — verified zero password leakage)
- `EENVELOPE` (`550`) (rejected sender/recipient envelope)
- `421` (`SMTP_RATE_LIMITED`) (temporary provider throttling)
