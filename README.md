# CRM AI Demo

A small CRM built with **Next.js 16**, **Tailwind**, **Supabase** (database + auth),
**Claude** (AI email drafting), and **Mailgun** (sending). Deployable to **Vercel**.

## Features

1. **Contacts** — store name, email, company, and notes. Full create / edit / delete,
   scoped per user with Supabase Row Level Security.
2. **AI email drafting** — on a contact, type a short prompt and click **Generate
   email**. Claude writes a subject + body using the contact's details.
3. **Review before send** — the generated subject and body are fully editable. You
   review, tweak, then click **Send**. Mailgun delivers it and the email is logged
   in the contact's history.

## Tech

- Next.js 16 (App Router) + React 19 + Tailwind v4
- `@supabase/ssr` for cookie-based auth (email/password)
- `@anthropic-ai/sdk` (server-side; the API key never reaches the browser)
- `mailgun.js` for delivery

## Setup

### 1. Install

```bash
npm install
```

### 2. Create a Supabase project & run the schema

1. Create a project at <https://supabase.com>.
2. Open **SQL Editor** and run the contents of
   [`supabase/migrations/0001_init.sql`](supabase/migrations/0001_init.sql).
   This creates the `contacts` and `emails` tables and enables Row Level Security.
3. **Authentication → Sign In / Providers → Email**: turn **Confirm email** OFF.
   The app logs users in immediately after sign-up (no email-confirmation step),
   so this must be off or new users won't get a session.

### 3. Configure environment variables

```bash
cp .env.example .env.local
```

Fill in:

- `NEXT_PUBLIC_SUPABASE_URL` and `NEXT_PUBLIC_SUPABASE_ANON_KEY` — Supabase →
  **Project Settings → API**.
- `ANTHROPIC_API_KEY` — <https://console.anthropic.com> → **API Keys**.
- `MAILGUN_API_KEY`, `MAILGUN_DOMAIN`, `MAILGUN_FROM` — your Mailgun account.
  - No verified domain yet? Use your Mailgun **sandbox** domain and add the
    recipient as an **Authorized Recipient** in Mailgun (sandbox can only send to
    verified addresses). EU accounts also set `MAILGUN_API_BASE=https://api.eu.mailgun.net`.

### 4. Run

```bash
npm run dev
```

Open <http://localhost:3000>. Sign up, add a contact, open it, generate an email,
review, and send.

## Deploy to Vercel

1. Push this repo to GitHub and import it in Vercel.
2. Add the same environment variables (from `.env.local`) in **Project Settings →
   Environment Variables**.
3. Deploy. Add your production URL to Supabase **Authentication → URL Configuration**.

## Notes

- The Claude API key and Mailgun key are only used in server-side route handlers
  (`app/api/emails/*`) — they are never exposed to the client.
- AI generation requires `ANTHROPIC_API_KEY`; sending requires Mailgun to be
  configured. The rest of the app (auth, contacts) works without them.
