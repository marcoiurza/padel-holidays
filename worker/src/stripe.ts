import type { Env } from "./env";
import { hmacHex } from "./util";

export interface CheckoutInput {
  amountCents: number;
  name: string;
  email: string;
  successUrl: string;
  cancelUrl: string;
  bookingId: string;
  kind: "deposit" | "balance" | "full";
  reference: string;
}

export async function createCheckout(env: Env, input: CheckoutInput) {
  if (!env.STRIPE_SECRET_KEY) {
    throw new Error("Stripe is not configured");
  }
  const body = new URLSearchParams();
  body.set("mode", "payment");
  body.set("success_url", input.successUrl);
  body.set("cancel_url", input.cancelUrl);
  body.set("customer_email", input.email);
  body.set("line_items[0][quantity]", "1");
  body.set("line_items[0][price_data][currency]", "eur");
  body.set("line_items[0][price_data][unit_amount]", String(input.amountCents));
  body.set("line_items[0][price_data][product_data][name]", input.name);
  body.set("metadata[booking_id]", input.bookingId);
  body.set("metadata[kind]", input.kind);
  body.set("metadata[reference]", input.reference);
  const res = await fetch("https://api.stripe.com/v1/checkout/sessions", {
    method: "POST",
    headers: {
      authorization: `Bearer ${env.STRIPE_SECRET_KEY}`,
      "content-type": "application/x-www-form-urlencoded"
    },
    body
  });
  const payload = (await res.json().catch(() => ({}))) as { id?: string; url?: string; error?: { message?: string } };
  if (!res.ok || !payload.id || !payload.url) {
    throw new Error(payload.error?.message || "Stripe did not return a checkout URL");
  }
  return { id: payload.id, url: payload.url };
}

export async function verifyStripeSignature(secret: string, header: string, raw: string) {
  const parts = Object.fromEntries(header.split(",").map((part) => part.split("=") as [string, string]));
  const timestamp = parts.t;
  const signature = parts.v1;
  if (!timestamp || !signature) return false;
  const age = Math.abs(Date.now() / 1000 - Number(timestamp));
  if (!Number.isFinite(age) || age > 300) return false;
  const expected = await hmacHex(secret, `${timestamp}.${raw}`);
  return expected === signature;
}
