# Padel Holidays

Private group padel trips. **The group trip, sorted.**

Live places: Watamu, Kenya, and Costa Blanca (Orihuela Costa / Torrevieja, fly into Alicante). Later: Mallorca, other European spots, possibly Italy. Seller: Iurza Consulting Limited. Host: Oscar Marhuenda, near Cox in the Vega Baja, plus local coaches.

From-prices, per person, minimum 8, flights not included: Costa Blanca Quick Set EUR 1,450 for 4 nights, Costa Blanca Full Match EUR 1,950 for 7 nights, Watamu Full Match EUR 2,550 for 7 nights. Golden Point is quote only. Quick Set is not offered in Kenya.

**Do not merge this branch, and do not point padel-holidays.com at it, until you say so.**

## Run

```bash
npm install
cp worker/.dev.vars.example worker/.dev.vars
# set ADMIN_API_TOKEN and ENVIRONMENT=development
npm run dev:api
PUBLIC_API_BASE=http://127.0.0.1:8787 npm run dev
```

Site: http://localhost:4321. API: http://127.0.0.1:8787. Tests: `npm test`.

`npm run build` writes `dist/` for Cloudflare Pages. The Worker is `worker/` and deploys separately. See [docs/RUNBOOK.md](docs/RUNBOOK.md) for every env var, Stripe, cron, D1, the bot API, and the go-live checklist.

## Preview

The default build shows **Preview, not live**, sends `noindex`, and blocks crawlers. Set `PUBLIC_PREVIEW=false` only for a launch build.

Quotes (`/q/<token>`) and `/admin` are noindex even after that.

## Offer, short

Included in a from-price: accommodation, daily coaching, court time, breakfast, airport transfers, a welcome dinner or social. Not included: flights. Add-ons are priced on the quote.

Payment after an approved quote is accepted: 30% deposit, balance 60 days before departure, card via Stripe. Deposit non-refundable. Within 60 days of departure the trip price is charged in full. Booking conditions are a draft pending a lawyer. No financial protection is claimed.
