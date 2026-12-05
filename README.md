# Padel Holidays

Static preview of the rebrand (Direction B, “Net in the Middle”).

The public site is a group padel trip company: **the group trip, sorted.** Watamu (Kenya) and Spain are the live destinations. Spain’s town is intentionally not invented. Prices are placeholders. This build does not take payment.

**Do not merge this into production, and do not point padel-holidays.com at it, until Marco has reviewed a preview.** The previous Next.js platform scaffold stays on `main`.

## Run

```bash
npm install
npm run dev
```

Dev server: `http://localhost:4321`.

```bash
npm run build
npm run preview
```

`npm run build` writes a static site to `dist/`. No server, no database, no adapter.

## Preview, not live

By default the build is a preview:

- a **Preview, not live** banner
- `<meta name="robots" content="noindex, nofollow">`
- `robots.txt` disallows all crawlers

That stays on unless you build with:

```bash
PUBLIC_PREVIEW=false npm run build
```

Set that only for a launch build Marco has approved. Also remove any host-level `X-Robots-Tag: noindex` if one was added by hand.

## Enquire form

Fields: name, email, group size, dates, destination, occasion, format (optional), message.

With no endpoint, submit shows a success state and **sends nothing**.

To connect later, set at **build** time:

```bash
PUBLIC_FORM_ENDPOINT="https://example.workers.dev/enquire" npm run build
```

The browser `POST`s JSON:

```json
{
  "name": "",
  "email": "",
  "groupSize": "",
  "dates": "",
  "destination": "",
  "occasion": "",
  "format": "",
  "message": "",
  "page": "/enquire"
}
```

A Cloudflare Worker or Formspree (JSON) can receive that. No Worker is deployed from this repo. No card payments.

## Deploy to Cloudflare Pages

Not done from this branch. When Marco wants a preview project (a `pages.dev` hostname, not the live domain):

1. Cloudflare Pages → Create project → connect this repo, or upload `dist/`.
2. Build command: `npm run build`
3. Build output directory: `dist`
4. Node: 22
5. Leave `PUBLIC_PREVIEW` unset so the banner and noindex remain.
6. Do **not** change DNS or attach `padel-holidays.com` until he says so.

`public/_headers` is copied into the build (nosniff, referrer policy, frame, permissions).

Vercel can also host the static build. `vercel.json` has security headers and no crons. A preview URL from Vercel’s Git integration is fine. Production is not.

## Brand

- Ink `#0F1B2D`, blue `#2457D6`, lime `#D6F04A`, sand `#F5EFE4`, chalk `#FFFFFF`
- Bricolage Grotesque (display) and Inter (text), self-hosted, SIL Open Font License 1.1 (`public/fonts/`)
- Logo SVGs from the identity kit. The hyphen is the net. Do not retype it.

## Photos

Credited stand-ins only. See `/credits`. Replace them with consented trip photography before a public launch. Files in the kit without a credit line, and shots with third-party racket brands, are not used.

## Decisions still open

1. Owning company, registered address, and the real `@padel-holidays.com` mailbox.
2. Format names Quick Set, Full Match, Golden Point (working, not cleared).
3. Spain: town, club, stay.
4. Host and coach names, photos, consent.
5. Real prices. The site only shows `From EUR X,XXX pp`.
6. Quote timing. Copy uses a working assumption of 2 working days and a 14-day hold, marked as unconfirmed.
7. Deposit, balance, minimum group size, cancellation. All unset. Draft booking conditions are not in force.
8. Financial protection. None is claimed. Do not add ATOL, insolvency or “money protected” wording until cover exists and a lawyer writes the line.
9. Kenya entry rules. Marked **verify**. Re-read GOV.UK before any guest email.
10. Trademark and the close name on padelholidays.com. A lawyer, not this site.
11. When the form may actually send, and which Worker or Formspree inbox.
12. A photo shoot. Stand-ins must come off the public site.
