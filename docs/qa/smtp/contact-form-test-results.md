# Contact Form & API Functional Test Results (TC-001 to TC-014)

**Test Suites Executed:**
- Backend API & Diagnostics: `src/__tests__/contactApi.test.ts` (Vitest + Supertest)
- Frontend Contact Form UI: `src/__tests__/contactForm.test.tsx` (Vitest + React Testing Library + userEvent)
- Full Portfolio Integration & Accessibility: `src/__tests__/portfolio.test.tsx`, `src/__tests__/accessibility.test.tsx`
- Live Local SMTP Verification: `node server/verifySmtp.js` & `node server/verifySmtp.js --send-test`
- Live Production API Probes: `https://lokesh-portfolio-contact-api.onrender.com`

---

## Test Case Matrix

| Test ID | Scenario | Frontend Result | Backend Result | Evidence / Notes |
| --- | --- | --- | --- | --- |
| **TC-001** | Valid contact submission | **PASS** | **PASS** | Loading state shown, `POST /api/contact` returns `200 ok: true`, success toast & inline status rendered, fields reset, 8s cooldown engaged. |
| **TC-002** | Empty name | **PASS** | **PASS** | Client blocks submit (`Full name is required.`), zero network requests; backend returns `400 VALIDATION_ERROR` with `errors.fullName`. |
| **TC-003** | Invalid email address (+ CRLF injection) | **PASS** | **PASS** | Client blocks `bad-email@` (`Please enter a valid email address.`); backend rejects `visitor@example.com\r\nBcc:...` with `400`. |
| **TC-004** | Empty subject | **PASS** | **PASS** | Client blocks submit (`Subject is required.`); backend returns `400` with `errors.subject`. |
| **TC-005** | Empty message | **PASS** | **PASS** | Client blocks submit (`Message is required.`); backend returns `400` with `errors.message`. |
| **TC-006** | Excessively long message (`3001` chars) | **PASS** | **PASS** | Counter renders `3001 / 3000` warning state; client & backend both reject (`3000 characters or fewer`). |
| **TC-007** | Multiple rapid submissions | **PASS** | **PASS** | Frontend `submittingRef` prevents duplicate clicks during in-flight request + 8s cooldown; backend enforces `429 RATE_LIMITED`. |
| **TC-008** | Backend unavailable (network error / `503`) | **PASS** | **PASS** | Network rejection displays `Unable to reach the contact server...`; unconfigured backend returns `503 SMTP_NOT_CONFIGURED`; inputs preserved; no fake success. |
| **TC-009** | SMTP authentication failure (`EAUTH` / `535`) | **PASS** | **PASS** | Backend returns `502 SMTP_AUTH_ERROR` with zero password leakage in response or server logs; frontend shows error & preserves inputs. |
| **TC-010** | SMTP connection timeout (`ETIMEDOUT` / `AbortError`) | **PASS** | **PASS** | Backend returns `502 SMTP_CONNECTION_ERROR`; frontend timeout (`AbortError`) displays timeout notice without clearing inputs. |
| **TC-011** | Gmail delivery failure (`EENVELOPE`, TLS, `421`, generic `502`) | **PASS** | **PASS** | Backend classifies `SMTP_ENVELOPE_ERROR`, `SMTP_TLS_ERROR`, `SMTP_RATE_LIMITED`, `EMAIL_DELIVERY_ERROR`; frontend renders accurate failure message. |
| **TC-012** | Successful Gmail delivery | **PASS (mocked E2E)** | **PASS (Local live SMTP)** / **Pending (Production retest)** | Local `verifySmtp.js --send-test` accepted by Gmail (`<3ae18234-5a67-20ac-128d-02da7fe1a97c@gmail.com>`); Apps Script `testSend()` confirmed received in Gmail inbox; production form retest pending `git push`. |
| **TC-013** | Correct `Reply-To` address & sender lock | **PASS** | **PASS** | Verified in `buildContactEmail()` & webhook payload: `From` locked to `SMTP_USER` (`Portfolio Contact Form`), `Reply-To` set strictly to visitor email. |
| **TC-014** | Mobile contact form submission (`375×812`) | **PASS** | **PASS** | Verified `autoComplete`, `type="email"`, hidden honeypot (`tabIndex=-1`, `aria-hidden="true"`), responsive layout (`>=44px` touch targets), and valid submission. |
