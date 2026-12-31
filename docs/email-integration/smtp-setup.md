# Gmail SMTP & App Password Setup Guide

This guide explains how to connect the portfolio's Express + Nodemailer backend (`server/`) to your Google Gmail inbox securely using **STARTTLS on port `587`** and a **Google App Password**.

> [!CAUTION]
> Never use your main Google account password in `.env`, never commit `.env` to GitHub, and never prefix SMTP secrets with `VITE_`.

---

## Step 1 — Enable 2-Step Verification on Your Google Account

1. Open [myaccount.google.com/security](https://myaccount.google.com/security).
2. Under **How you sign in to Google**, select **2-Step Verification**.
3. Follow Google's prompts to turn on 2-Step Verification (required before Google allows App Passwords).

## Step 2 — Generate a Gmail App Password

1. Visit [myaccount.google.com/apppasswords](https://myaccount.google.com/apppasswords) (or search **App passwords** inside Google Account Security).
2. In **App name**, enter a clear label such as `Lokesh Portfolio Backend`.
3. Click **Create**.
4. Copy the generated 16-character password (Google displays it in 4 groups of 4 characters; you may omit spaces when pasting into `.env`).

## Step 3 — Configure Your Local `.env` File

1. Copy `.env.example` to `.env` in the project root (`e:\portfolio-new\.env`):
   ```bash
   cp .env.example .env
   ```
2. Fill in your Gmail address and the 16-character App Password:
   ```env
   PORT=5000
   CORS_ORIGIN=http://127.0.0.1:5173,http://localhost:5173,http://127.0.0.1:4173,http://localhost:4173

   SMTP_HOST=smtp.gmail.com
   SMTP_PORT=587
   SMTP_SECURE=false
   SMTP_USER=your.email@gmail.com
   SMTP_PASS=your16charapppassword
   CONTACT_RECEIVER=your.email@gmail.com
   ```
3. Verify `.env` is ignored by Git (already listed in `.gitignore`):
   ```bash
   git status --ignored
   ```

## Step 4 — Verify TLS Handshake & Live Inbox Delivery

1. Test SMTP authentication and STARTTLS handshake without sending an email:
   ```bash
   npm run verify:smtp
   ```
2. Send a live verification email to your Gmail inbox:
   ```bash
   node server/verifySmtp.js --send-test
   ```
3. Confirm the email arrives in your Gmail inbox and verify the **Reply-To** header points to the visitor address.

## Step 5 — Run Frontend + Backend Together Locally

Open two terminals in `e:\portfolio-new`:
- **Terminal 1 (Express SMTP API on port `5000`):**
  ```bash
  npm run dev:server
  ```
- **Terminal 2 (Vite React Dev Server on port `5173` — automatically proxies `/api` to port `5000`):**
  ```bash
  npm run dev
  ```

## Transport Security Details (`server/services/mailer.js`)
- **Host:** `smtp.gmail.com`
- **Port:** `587`
- **TLS Mode:** `secure: false` with `requireTLS: true` (upgrades cleanly via **STARTTLS** enforcing `TLSv1.2+` and strict certificate validation `rejectUnauthorized: true`).
- **Sender Lock:** The `From` header is always set to `SMTP_USER` so visitors can never spoof sender headers; the visitor's validated email is placed strictly in `Reply-To`.

---

## Step 6 — Free Cloud Hosting (Render Free Tier): Google Apps Script HTTPS Gmail Bridge

Cloud hosts such as **Render Free Web Services** block outbound TCP SMTP ports (`25`, `465`, `587`), which causes direct Nodemailer connections to time out in production even when local SMTP works.

To deliver messages directly to your Gmail inbox over HTTPS (`443`) without switching away from Google/Gmail, `server/services/mailer.js` automatically uses the **Google Apps Script HTTPS Gmail Bridge** whenever `GMAIL_WEBHOOK_URL` and `GMAIL_WEBHOOK_SECRET` are set:

1. Open [script.google.com](https://script.google.com/home/start) signed in to your Gmail account (`CONTACT_RECEIVER`) and click **New project**.
2. Copy the full contents of `server/google-apps-script/Code.gs` into the Apps Script editor's `Code.gs` file and save.
3. Open **Project Settings (gear icon) → Script Properties → Add script property**:
   - **Property:** `WEBHOOK_SECRET`
   - **Value:** a strong random secret string (e.g. 24+ characters).
4. Click **Deploy → New deployment → Select type: Web app**:
   - **Execute as:** `Me`
   - **Who has access:** `Anyone`
   - Authorize Gmail sending permissions when prompted and copy the resulting `/exec` Web App URL.
5. In Render (`lokesh-portfolio-contact-api` → **Environment**), add:
   - `GMAIL_WEBHOOK_URL` = your copied `/exec` URL
   - `GMAIL_WEBHOOK_SECRET` = the exact same `WEBHOOK_SECRET` value
6. Confirm `GET /api/health` returns:
   ```json
   {
     "status": "ok",
     "smtpConfigured": true,
     "transport": "gmail-https-bridge"
   }
   ```
