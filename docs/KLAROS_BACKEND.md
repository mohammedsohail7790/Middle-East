# Klaros public-forms backend

A second deployment of this gateway for Klaros AI (meetklaros.com), on its own database. It serves only the website's fit check, "book a call" form and the Opportunity
Audit (questionnaire link, AI-drafted report, team review, Stripe payment, PDF delivery). It has no phone, voice, dashboard or WebSocket side.

It is the same code as Halla. `BRAND=klaros` switches names, addresses, currency (US dollars), prices, audit rates and report language (English only). With `BRAND`
unset, everything is Halla exactly as before. Brand values live in `apps/gateway/src/services/brand.ts`.

Nothing here is shared with Halla: its own Postgres, its own Stripe account, its own Resend sender, its own secrets.

## What runs

- Entry point: `apps/gateway/src/index-public.ts` (compiled to `dist/apps/gateway/src/index-public.js`). It mounts only
  `/api/v1/public/consult-request`, `/api/v1/public/fit-check`, `/api/v1/public/audit/*` and the audit Stripe webhook, plus `/health` and `/ready`.
- It does **not** need Redis, Twilio, Supabase, `JWT_SECRET` or the voice settings. The full gateway (`src/index.ts`) is unchanged.
- `/ready` returns 200 only when the database answers; use it as the Render health check.

## Database

Plain Postgres (for example a Render Postgres). Apply once, safe to repeat:

```
psql "$DATABASE_URL" -f supabase/klaros/001_public_forms.sql
```

This is migrations 080 and 084 in order (084 references the audit table), with the Supabase-only `REVOKE` statements guarded so a database without the `anon` and
`authenticated` roles accepts the file. It creates 8 tables (`audit_reports`, `audit_form_drafts`, `consultancy_leads`, and the proposal, project, milestone and support
tables the webhook may touch). It was applied twice to an empty local Postgres with no errors.

## Environment (Render web service)

| Variable | Value |
| --- | --- |
| `BRAND` | `klaros` |
| `NODE_ENV` | `production` |
| `DATABASE_URL` | the Klaros Postgres connection string (`PGSSLMODE=require` for Render) |
| `PUBLIC_SITE_URL` | `https://meetklaros.com` |
| `GATEWAY_PUBLIC_URL` | this service's public address, for example `https://api.meetklaros.com` |
| `ALLOWED_ORIGINS` | `https://meetklaros.com,https://www.meetklaros.com` (no `*` in production) |
| `AUDIT_LINK_SECRET` | a long random string. Changing it invalidates every private link already sent |
| `RESEND_API_KEY`, `EMAIL_FROM` | Resend key; sender such as `hello@meetklaros.com` (the domain must be verified in Resend) |
| `AUDIT_LEAD_EMAILS` | comma-separated team addresses that receive fit checks, questionnaire answers and review links |
| `AUDIT_REPLY_TO` | optional; defaults to `hello@meetklaros.com` |
| `AUDIT_STRIPE_SECRET_KEY`, `AUDIT_STRIPE_WEBHOOK_SECRET` | Klaros's own Stripe account. Use test-mode keys first |
| `OPENAI_API_KEY`, `AUDIT_REPORT_MODEL` | for the report draft (`gpt-4o` by default) |
| `TRUST_PROXY_HOPS` | `1` on Render (default) so rate limits see the real client address |

Optional: `AUDIT_PRICES_JSON` (for example `{"USD":1500}`), `AUDIT_RATE_TIER1_AED`, `AUDIT_RATE_TIER2_AED`, `AUDIT_RATE_TIER3_AED`, `AUDIT_RATE_BLENDED_AED`,
`AUDIT_PRICE_ROUND_TO_AED`, `AUDIT_PRICE_BUFFER_PCT`, `AUDIT_BUILD_HOURS_PER_WEEK` (the `_AED` suffix is historical: on a Klaros deployment these are dollars),
`AUDIT_TAX_RATE_ID`, `EMAIL_LOGO_URL`.

Stripe: create a webhook endpoint at `<GATEWAY_PUBLIC_URL>/api/v1/public/audit/stripe-webhook` for `checkout.session.completed` and copy its signing secret into
`AUDIT_STRIPE_WEBHOOK_SECRET`.

## Render service

- Type: web service, Node. Build: `npm install && npm run build -w @halla-ai/gateway`. Start: `node apps/gateway/dist/apps/gateway/src/index-public.js`
  (confirm the output path after the first build). Health check: `/ready`.
- Use a paid plan: on the free plan the service sleeps after idle time and a Stripe webhook arriving then can be missed.
- Do not reuse `apps/gateway/render.yaml` or the root `render.yaml` as they are: they describe the full Halla gateway and include Halla-only settings.

## Klaros values that are assumptions, to confirm

- Audit rates (USD): tiers 80 / 130 / 185 an hour, blended 110, rounded up to the nearest 100. These are the Halla dirham rates divided by 3.67 and rounded; they keep a
  typical build inside the advertised $3,000 to $20,000. Change with the `AUDIT_RATE_*` settings.
- Fit-check budget bands: under $1,500, $1,500 to $5,000, $5,000 to $20,000, over $20,000. "Under $1,500" counts as below the audit price.
- The logo in e-mails is `https://meetklaros.com/logo-klaros-dark.png`, so that file must exist on the Klaros website (or set `EMAIL_LOGO_URL`).
- Audit report and e-mails are English only. The Arabic report and form are Halla-only.
- `AUDIT_LEAD_EMAILS` has no default for Klaros other than `hello@meetklaros.com`.

## Not covered here

- The Klaros website pages (`/fit-check`, `/consult-signup`, `/opportunity-audit`, the questionnaire and the pay and paid pages) call this service from the Klaros repo.
  They post the structured fields this gateway expects, not the free-text message the interim forms send to the contact endpoint.
- A Stripe checkout session has not been created against a real Stripe account yet; the payment path was only checked up to the point where a key is needed.
