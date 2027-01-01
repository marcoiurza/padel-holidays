# Padel Holidays

Padel Holidays is closing down in 2027. This repo now builds a single closure landing page for [padel-holidays.com](https://padel-holidays.com/). The domains are for sale as one package. Open to offers.

The booking API still lives in `worker/` and is not used by the landing page.

## Run

```bash
npm install
npm run build
npx wrangler dev --config site/wrangler.toml
```

`npm run build` writes `dist/`. The site Worker serves that folder. Every old path 301s to `/`.

## Deploy

Production, only when asked:

```bash
npm run build
npx wrangler deploy --config site/wrangler.toml
```

That updates `padel-holidays-site`. It does not change DNS.

For a separate workers.dev preview that does not touch production, see [docs/CLOSURE-PREVIEW.md](docs/CLOSURE-PREVIEW.md).
