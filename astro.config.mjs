import { defineConfig } from "astro/config";

// Static output. No adapter, no server. The site Worker publishes `dist/`.
export default defineConfig({
  site: "https://padel-holidays.com",
  output: "static",
  compressHTML: true,
  build: {
    inlineStylesheets: "always"
  }
});
