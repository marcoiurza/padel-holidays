import { defineConfig } from "astro/config";

// Static output. No adapter, no server. Cloudflare Pages and any static host
// can publish `dist/`. Preview builds stay noindex unless PUBLIC_PREVIEW=false.
export default defineConfig({
  site: "https://padel-holidays.com",
  output: "static",
  compressHTML: true,
  build: {
    // One small stylesheet. Inlining it keeps it off the critical request chain.
    inlineStylesheets: "always"
  }
});
