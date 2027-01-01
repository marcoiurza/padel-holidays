import { defineWorkersConfig } from "@cloudflare/vitest-pool-workers/config";

export default defineWorkersConfig({
  test: {
    setupFiles: ["./test/apply-migrations.ts"],
    poolOptions: {
      workers: {
        wrangler: { configPath: "./wrangler.toml" },
        miniflare: {
          bindings: {
            ADMIN_API_TOKEN: "test-admin-token",
            ENVIRONMENT: "test",
            STRIPE_SECRET_KEY: "sk_test_mock",
            STRIPE_WEBHOOK_SECRET: "whsec_test",
            SITE_URL: "http://localhost:4321",
            NOTIFY_EMAIL: "hello@padel-holidays.com",
            EMAIL_FROM: "Padel Holidays <hello@padel-holidays.com>",
            COMPANY_NAME: "Iurza Consulting Limited",
            COMPANY_ADDRESS: "205 Burhill House, Greyhound Parade, London, England, SW17 0RD",
            DEPOSIT_PERCENT: "30",
            BALANCE_DUE_DAYS: "60",
            ENQUIRY_WEBHOOK_URL: "https://hooks.example/enquiry",
            ENQUIRY_WEBHOOK_SECRET: "hook-secret"
          }
        }
      }
    }
  }
});
