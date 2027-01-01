# Closure landing page preview

This deploys the closure page to a **separate** Worker named `padel-holidays-closing-preview` on workers.dev. It does not touch `padel-holidays-site`, production DNS, or the live domain.

Do not run these commands against `site/wrangler.toml` unless you mean to replace production.

## Preview deploy

From the repo root:

```bash
npm install
npm run build
npx wrangler deploy --config site/wrangler.preview.toml
```

Wrangler prints a workers.dev URL for `padel-holidays-closing-preview`. Open `/` there. Old paths such as `/book`, `/enquire` and `/q/example` should 301 to `/`.

The preview config has no custom domain, no zone routes, and no API service binding.

## Production deploy (only when asked)

```bash
npm run build
npx wrangler deploy --config site/wrangler.toml
```

That updates the existing Worker `padel-holidays-site`. It still does not change DNS by itself.
