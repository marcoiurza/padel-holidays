# Padel Holidays

Private group padel trips. **We run the padel. You pick where to stay.**

Live places: Watamu, Kenya, and Costa Blanca (Orihuela Costa / Torrevieja, fly into Alicante). Later: Mallorca, other European spots, possibly Italy. Seller: Iurza Consulting Limited, company number 14219143, 205 Burhill House, Greyhound Parade, London, England, SW17 0RD. Host: Oscar Marhuenda, near Cox in the Vega Baja, plus local coaches.

From-prices, per person, groups of 8 or more, accommodation not included: Costa Blanca Quick Set from €650 for 4 days of padel (the format is 3–4 days; not offered in Watamu), Costa Blanca Full Match from €950 for 6 days, Watamu Full Match from €1,350 for 6 days (the format is 6–7 days). Golden Point is quote only.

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

Included: coaching, court time, hosting, a welcome dinner or social. Not included, book direct: accommodation, flights, airport transfers, breakfast, car hire.

We sell padel programmes only (coaching, court time, hosting and a welcome dinner). Accommodation, flights, transfers and breakfast are not included: you book them direct with the providers you choose.

Payment after an approved quote is accepted: 30% deposit on the programme, balance 60 days before departure, card via Stripe. Deposit non-refundable. Within 60 days of departure the programme price is charged in full. Booking conditions are a draft pending a lawyer. Financial protection is not claimed.
