export interface Env {
  DB: D1Database;
  RATE_LIMIT?: KVNamespace;
  AI?: {
    run: (model: string, input: { messages: { role: string; content: string }[] }) => Promise<{ response?: string }>;
  };
  ENVIRONMENT: string;
  SITE_URL: string;
  EMAIL_FROM: string;
  NOTIFY_EMAIL: string;
  COMPANY_NAME: string;
  COMPANY_ADDRESS: string;
  DEPOSIT_PERCENT: string;
  BALANCE_DUE_DAYS: string;
  ADMIN_API_TOKEN?: string;
  STRIPE_SECRET_KEY?: string;
  STRIPE_WEBHOOK_SECRET?: string;
  RESEND_API_KEY?: string;
  TURNSTILE_SECRET_KEY?: string;
  ENQUIRY_WEBHOOK_URL?: string;
  ENQUIRY_WEBHOOK_SECRET?: string;
  LLM_API_URL?: string;
  LLM_API_KEY?: string;
  AI_MODEL?: string;
}

export function siteUrl(env: Env) {
  return (env.SITE_URL || "https://padel-holidays.com").replace(/\/$/, "");
}

export function depositPercent(env: Env) {
  const n = Number(env.DEPOSIT_PERCENT || "30");
  return Number.isFinite(n) && n > 0 && n < 100 ? n : 30;
}

export function balanceDueDays(env: Env) {
  const n = Number(env.BALANCE_DUE_DAYS || "60");
  return Number.isFinite(n) && n > 0 ? n : 60;
}
