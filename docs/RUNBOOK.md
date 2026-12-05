# Padel Holidays runbook

The marketing site is a static Astro build. The booking system is a Cloudflare Worker with D1. Nothing in this repo is wired to production DNS. Do not attach `padel-holidays.com` until the go-live checklist is done.

## Architecture

```
Browser
  ├─ Astro site (Worker padel-holidays-site, or the current Vercel preview)
  ├─ POST /api/enquiries, /api/chat, /api/quotes/:token/accept
  └─ Worker (padel-holidays-api)
        ├─ D1  enquiries, quotes, bookings, email log, chat, stripe events
        ├─ optional KV rate limit
        ├─ Resend for email (or queue in D1 if the key is absent)
        ├─ Stripe Checkout (dynamic price_data, no Products)
        ├─ Turnstile siteverify
        ├─ optional Workers AI or LLM_API_URL for chat
        └─ cron 08:00 UTC daily
```

The owner approves every quote before a payment link exists. The assistant may draft a quote and answer chat. It does not send a Stripe URL.

## Commands

```bash
npm install
npm run dev          # site on :4321
npm run dev:api      # worker on :8787, reads worker/.dev.vars
npm test             # worker vitest + miniflare
npm run build        # static dist/
```

Local site env:

```
PUBLIC_API_BASE=http://127.0.0.1:8787
```

Copy `worker/.dev.vars.example` to `worker/.dev.vars` and set `ENVIRONMENT=development` plus `ADMIN_API_TOKEN`.

## Deploy

Do this on a Cloudflare account that is not yet the live zone, or as a workers.dev / pages.dev hostname.

1. `npx wrangler login` from `worker/` (or set `CLOUDFLARE_API_TOKEN`).
2. `npx wrangler d1 create padel-holidays` and paste the database id into `worker/wrangler.toml`.
3. `npx wrangler d1 migrations apply padel-holidays --remote` (only when you mean to create the remote database).
4. Set secrets (next section). Keep `ENVIRONMENT=production` in wrangler vars.
5. `npm run build` at the repo root writes `dist/`. Set `PUBLIC_API_BASE` to the API Worker URL and `PUBLIC_TURNSTILE_SITE_KEY` before that build.
6. Site Worker: `npx wrangler deploy --config site/wrangler.toml`. The name is `padel-holidays-site`. It serves `dist` and rewrites `/q/<token>` to the `/q/_/` shell, because Workers static assets ignore `public/_redirects`. The shell path itself is not rewritten, so auto-trailing-slash does not redirect the guest away from their token. It does not change DNS.
7. API Worker: `npx wrangler deploy` from `worker/` when you intend to. That does not change DNS by itself.

`public/_redirects` is for hosts that honour it. Vercel uses `vercel.json` for the same rewrite. The site Worker is what applies it on Cloudflare.

## Environment

Site (build time, public):

| Name | Purpose |
|---|---|
| `PUBLIC_PREVIEW` | `false` only for a launch build. Default keeps the banner and noindex. |
| `PUBLIC_API_BASE` | Worker origin, no trailing slash. |
| `PUBLIC_TURNSTILE_SITE_KEY` | Turnstile site key. |

Worker vars in `wrangler.toml` (not secret):

| Name | Purpose |
|---|---|
| `ENVIRONMENT` | `production` fail-closes Turnstile. `development` or `test` allows missing Turnstile. |
| `SITE_URL` | Links in emails and Stripe return URLs. |
| `EMAIL_FROM` | Resend from address. Must be a verified domain. |
| `NOTIFY_EMAIL` | `hello@padel-holidays.com` |
| `COMPANY_NAME` | Iurza Consulting Limited |
| `COMPANY_ADDRESS` | 205 Burhill House, Greyhound Parade, London, England, SW17 0RD. Company number 14219143. |
| `DEPOSIT_PERCENT` | 30 |
| `BALANCE_DUE_DAYS` | 60 |

Worker secrets (`wrangler secret put`, never commit):

| Name | Purpose |
|---|---|
| `ADMIN_API_TOKEN` | Bearer token for the bot and `/admin`. |
| `STRIPE_SECRET_KEY` | `sk_test_` until go-live, then `sk_live_`. |
| `STRIPE_WEBHOOK_SECRET` | Signing secret for `/api/stripe/webhook`. |
| `RESEND_API_KEY` | Sends mail. If unset, emails are stored in `email_log` as `queued`. |
| `TURNSTILE_SECRET_KEY` | Required when `ENVIRONMENT=production`. |
| `ENQUIRY_WEBHOOK_URL` | Optional JSON POST for an external assistant. |
| `ENQUIRY_WEBHOOK_SECRET` | HMAC-SHA256 of the raw body, header `x-ph-signature`. |
| `LLM_API_URL` / `LLM_API_KEY` | Optional chat model. Body is `{ messages }`. |
| `AI_MODEL` | Workers AI model, default `@cf/meta/llama-3.1-8b-instruct`. |

Optional KV: uncomment `RATE_LIMIT` in `wrangler.toml` after `wrangler kv namespace create RATE_LIMIT`. Without it, enquiry rate limiting is off.

Optional Workers AI: uncomment the `[ai]` binding. Without AI and without `LLM_API_URL`, chat uses the built-in answer file.

## Stripe

No Products or Prices in the dashboard. Checkout Sessions use `price_data` and `unit_amount` in cents.

Webhook endpoint: `https://<worker>/api/stripe/webhook`  
Event: `checkout.session.completed`  
Metadata: `booking_id`, `kind` (`deposit`, `balance`, or `full`), `reference`.

Success URL for a deposit or full payment: `{SITE_URL}/q/<token>?paid=1`  
Balance links from the cron use `{SITE_URL}/booked/<reference>?paid=balance` as the return URL. The booking row is the source of truth after the webhook.

If departure is inside 60 days when the guest accepts, Checkout charges 100% (`kind=full`). Otherwise it charges 30%.

Test mode: `sk_test_` and the Stripe CLI:

```bash
stripe listen --forward-to http://127.0.0.1:8787/api/stripe/webhook
```

The vitest suite mocks `api.stripe.com` and signs a webhook with `whsec_test`. It does not call Stripe.

## Cron

`0 8 * * *` UTC. For each booking with a paid deposit and not cancelled:

| When | Email |
|---|---|
| 67 days or fewer, still more than 62 | Balance reminder, no link |
| 62 days or fewer, still more than 60 | Second reminder, no link |
| 60 days or fewer, balance still unpaid | Stripe balance link, once |
| 21 days or fewer, before departure | Pre-trip note. Entry rules are marked VERIFY. |
| 2 days after the return date | Review request. Nothing is published without a yes. |

A missed day still sends on the next run. `reminder_log` stops duplicates.

## D1

Schema: `worker/migrations/0001_init.sql`.

Tables: `enquiries`, `quotes`, `bookings`, `email_log`, `reminder_log`, `stripe_events`, `chat_sessions`, `chat_messages`, `counters`, `settings`.

References are `PH-YYYY-NNN` from `counters`.

Apply locally:

```bash
cd worker && npx wrangler d1 migrations apply padel-holidays --local
```

## Bot API

OpenAPI: `GET /api/openapi.json`.

Public:

- `POST /api/enquiries` JSON. Minimum group 8. Quick Set cannot be Watamu. Requires `consent: true`. Turnstile token field `turnstileToken`.
- `GET /api/quotes/:token` only after the owner approves. Drafts return 404.
- `POST /api/quotes/:token/accept` returns `{ url }` for Stripe Checkout.
- `POST /api/chat` `{ sessionId?, message? }` or `{ handoff: { ...enquiry fields } }`.
- `POST /api/stripe/webhook`

Admin, header `Authorization: Bearer <ADMIN_API_TOKEN>`:

- `GET /api/admin/summary`
- `GET /api/admin/enquiries`
- `GET /api/admin/quotes`
- `GET /api/admin/bookings`
- `POST /api/admin/quotes` body:

```json
{
  "enquiryId": "uuid",
  "departureDate": "2027-06-12",
  "nights": 6,
  "groupSize": 8,
  "perPersonCents": 135000,
  "lineItems": [{ "label": "Full Match Watamu", "quantity": 8, "unitCents": 135000 }],
  "addOns": [{ "label": "Boat trip", "cents": 40000 }]
}
```

- `POST /api/admin/quotes/:id/approve` emails the guest the `/q/<token>` link.
- `POST /api/admin/bookings/:id/balance-link` creates a balance Checkout session.

Enquiry webhook body: `{ "type": "enquiry.created", "enquiry": { ...row } }`.

The bot may draft quotes. It must not call approve, accept, or balance-link. Those are the owner's.

## Emails

Branded shell: ink header, lime bar, Helvetica/Arial (email-safe stand-in for the brand type). Kinds: `enquiry_guest`, `enquiry_ops`, `quote_ready`, `deposit_paid`, `balance_reminder_67`, `balance_reminder_62`, `balance_due`, `pre_trip`, `post_trip`.

Resend is the sender when `RESEND_API_KEY` is set. Verify `hello@padel-holidays.com` there, or send from a Resend-verified domain and set `EMAIL_FROM`.

## Go-live checklist

- [ ] Lawyer has replaced the draft booking conditions, terms and privacy notice.
- [x] Registered office is 205 Burhill House, Greyhound Parade, London, England, SW17 0RD. Company number 14219143.
- [x] Padel-only from-prices: Costa Blanca Quick Set from €650 for 4 days, Costa Blanca Full Match from €950 for 6 days, Watamu Full Match from €1,350 for 6 days. Per person, groups of 8 or more, accommodation not included. Golden Point stays quote only.
- [ ] `ENVIRONMENT=production`, Turnstile site key and secret set.
- [ ] Email Routing receives `hello@padel-holidays.com`.
- [ ] Resend (or the chosen sender) delivers from that domain. Send a test enquiry.
- [ ] Stripe live keys and the live webhook. A £0 path is not used; charge a real test in test mode first.
- [ ] D1 migrations applied on the production database.
- [ ] `PUBLIC_PREVIEW=false` only on the build that should be indexed.
- [ ] DNS for `padel-holidays.com` is a separate, explicit change. This repo does not do it.
- [ ] WhatsApp Business number replaces the placeholder, then the bot is connected.
- [ ] Costa Blanca photos still a stand-in (Quick Set court). Watamu album (December 2025, 19 photos) and Oscar's portrait are in. See `/credits`.
- [ ] No financial-protection sentence has been added.
- [ ] Kenya and Spain entry lines re-read on official advice before a pre-trip email is trusted.
