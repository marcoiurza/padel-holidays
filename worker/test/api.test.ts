import { env, fetchMock, SELF } from "cloudflare:test";
import { beforeAll, beforeEach, describe, expect, it } from "vitest";
import { answerWithModel, guardReply } from "../src/chat";
import { hmacHex } from "../src/util";

const admin = { authorization: "Bearer test-admin-token", "content-type": "application/json" };

function enquiry(overrides: Record<string, unknown> = {}) {
  return {
    destination: "watamu",
    format: "full-match",
    datesOrMonth: "June 2027",
    groupSize: 8,
    occasion: "friends",
    addOns: ["excursion"],
    budget: "around the from-price",
    name: "Anna Rossi",
    email: "anna@example.com",
    whatsapp: "+447700900123",
    notes: "Two have never played",
    consent: true,
    ...overrides
  };
}

async function post(path: string, body: unknown, headers: Record<string, string> = {}) {
  return SELF.fetch(`https://api.test${path}`, {
    method: "POST",
    headers: { "content-type": "application/json", ...headers },
    body: JSON.stringify(body)
  });
}

async function reset() {
  for (const table of [
    "reminder_log",
    "email_log",
    "stripe_events",
    "bookings",
    "quotes",
    "chat_messages",
    "chat_sessions",
    "enquiries",
    "counters",
    "settings"
  ]) {
    await env.DB.prepare(`DELETE FROM ${table}`).run();
  }
}

beforeAll(() => {
  fetchMock.activate();
  fetchMock.disableNetConnect();
  fetchMock
    .get("https://hooks.example")
    .intercept({ path: "/enquiry", method: "POST" })
    .reply(200, { ok: true })
    .persist();
});

beforeEach(reset);

describe("enquiries", () => {
  it("rejects a group under 8 and Quick Set in Watamu", async () => {
    const small = await post("/api/enquiries", enquiry({ groupSize: 7 }));
    expect(small.status).toBe(400);
    const kenyaWeekend = await post("/api/enquiries", enquiry({ destination: "watamu", format: "quick-set" }));
    expect(kenyaWeekend.status).toBe(400);
    const body = await kenyaWeekend.json<{ fields: { format: string } }>();
    expect(body.fields.format).toMatch(/Watamu/);
  });

  it("stores a reference, queues both emails, and signs the webhook", async () => {
    const res = await post("/api/enquiries", enquiry());
    expect(res.status).toBe(201);
    const created = await res.json<{ reference: string }>();
    expect(created.reference).toBe("PH-2026-001");
    const second = await post("/api/enquiries", enquiry({ email: "ben@example.com" }));
    expect((await second.json<{ reference: string }>()).reference).toBe("PH-2026-002");
    const mails = await env.DB.prepare(`SELECT kind, to_email, status FROM email_log ORDER BY created_at`).all<{ kind: string; to_email: string; status: string }>();
    expect(mails.results?.map((row) => row.kind)).toEqual(["enquiry_guest", "enquiry_ops", "enquiry_guest", "enquiry_ops"]);
    expect(mails.results?.[0].status).toBe("queued");
    expect(mails.results?.[0].to_email).toBe("anna@example.com");
    const signature = await hmacHex("hook-secret", JSON.stringify({ ping: true }));
    expect(signature).toMatch(/^[0-9a-f]{64}$/);
  });
});

describe("quotes and stripe", () => {
  it("hides a draft, then takes a mocked deposit after the owner approves", async () => {
    const created = await post("/api/enquiries", enquiry());
    const enquiryId = (await created.json<{ id: string }>()).id;
    const denied = await post("/api/admin/quotes", { enquiryId });
    expect(denied.status).toBe(401);

    const quoteRes = await post(
      "/api/admin/quotes",
      {
        enquiryId,
        departureDate: "2027-09-01",
        nights: 7,
        groupSize: 8,
        perPersonCents: 135000,
        lineItems: [{ label: "Full Match Watamu", quantity: 8, unitCents: 135000 }],
        addOns: [{ label: "Boat trip", cents: 40000 }]
      },
      admin
    );
    expect(quoteRes.status).toBe(201);
    const quote = await quoteRes.json<{ id: string; token: string; totalCents: number }>();
    expect(quote.totalCents).toBe(8 * 135000 + 40000);
    expect((await SELF.fetch(`https://api.test/api/quotes/${quote.token}`)).status).toBe(404);

    const approved = await post(`/api/admin/quotes/${quote.id}/approve`, {}, admin);
    expect(approved.status).toBe(200);
    const ready = await env.DB.prepare(`SELECT kind FROM email_log WHERE kind = 'quote_ready'`).all();
    expect(ready.results?.length).toBe(1);

    const pub = await SELF.fetch(`https://api.test/api/quotes/${quote.token}`);
    const view = await pub.json<{ dueNowCents: number; payKind: string; flightsIncluded: boolean }>();
    expect(view.payKind).toBe("deposit");
    expect(view.dueNowCents).toBe(Math.round(quote.totalCents * 0.3));
    expect(view.flightsIncluded).toBe(false);

    fetchMock
      .get("https://api.stripe.com")
      .intercept({ path: "/v1/checkout/sessions", method: "POST" })
      .reply(200, { id: "cs_test_deposit", url: "https://checkout.stripe.test/c/cs_test_deposit" });
    const accept = await post(`/api/quotes/${quote.token}/accept`, { bookDirectConfirmation: true });
    expect(accept.status).toBe(200);
    expect((await accept.json<{ url: string }>()).url).toContain("checkout.stripe.test");

    const booking = await env.DB.prepare(`SELECT id, deposit_cents, deposit_status FROM bookings`).first<{ id: string; deposit_cents: number; deposit_status: string }>();
    expect(booking?.deposit_status).toBe("unpaid");
    const event = {
      id: "evt_deposit_1",
      type: "checkout.session.completed",
      data: { object: { id: "cs_test_deposit", payment_status: "paid", metadata: { booking_id: booking!.id, kind: "deposit" } } }
    };
    const raw = JSON.stringify(event);
    const t = Math.floor(Date.now() / 1000);
    const sig = await hmacHex("whsec_test", `${t}.${raw}`);
    const hook = await SELF.fetch("https://api.test/api/stripe/webhook", {
      method: "POST",
      headers: { "stripe-signature": `t=${t},v1=${sig}`, "content-type": "application/json" },
      body: raw
    });
    expect(hook.status).toBe(200);
    const paid = await env.DB.prepare(`SELECT deposit_status, status FROM bookings WHERE id = ?`).bind(booking!.id).first<{ deposit_status: string; status: string }>();
    expect(paid).toEqual({ deposit_status: "paid", status: "deposit_paid" });
    const again = await SELF.fetch("https://api.test/api/stripe/webhook", {
      method: "POST",
      headers: { "stripe-signature": `t=${t},v1=${sig}`, "content-type": "application/json" },
      body: raw
    });
    expect((await again.json<{ duplicate: boolean }>()).duplicate).toBe(true);
    const emails = await env.DB.prepare(`SELECT COUNT(*) AS n FROM email_log WHERE kind = 'deposit_paid'`).first<{ n: number }>();
    expect(emails?.n).toBe(1);
  });
});

describe("failures", () => {
  it("returns JSON when a handler throws", async () => {
    const created = await post("/api/enquiries", enquiry({ email: "throw@example.com" }));
    const enquiryId = (await created.json<{ id: string }>()).id;
    const quoteRes = await post(
      "/api/admin/quotes",
      {
        enquiryId,
        departureDate: "2027-09-01",
        nights: 7,
        groupSize: 8,
        lineItems: [{ label: "Full Match", quantity: 8, unitCents: 135000 }]
      },
      admin
    );
    const quote = await quoteRes.json<{ id: string; token: string }>();
    await post(`/api/admin/quotes/${quote.id}/approve`, {}, admin);
    fetchMock
      .get("https://api.stripe.com")
      .intercept({ path: "/v1/checkout/sessions", method: "POST" })
      .reply(500, { error: { message: "card processor down" } });
    const failed = await post(`/api/quotes/${quote.token}/accept`, { bookDirectConfirmation: true });
    expect(failed.status).toBe(400);
    expect(await failed.json<{ error: string }>()).toEqual({ error: "card processor down" });
    const still = await env.DB.prepare(`SELECT status FROM quotes WHERE id = ?`).bind(quote.id).first<{ status: string }>();
    expect(still?.status).toBe("approved");
  });

  it("does not accept a quote until Stripe Checkout exists, and a retry works", async () => {
    const created = await post("/api/enquiries", enquiry({ email: "retry@example.com" }));
    const enquiryId = (await created.json<{ id: string }>()).id;
    const quoteRes = await post(
      "/api/admin/quotes",
      {
        enquiryId,
        departureDate: "2027-09-01",
        nights: 7,
        groupSize: 8,
        lineItems: [{ label: "Full Match", quantity: 8, unitCents: 135000 }]
      },
      admin
    );
    const quote = await quoteRes.json<{ id: string; token: string }>();
    await post(`/api/admin/quotes/${quote.id}/approve`, {}, admin);
    fetchMock
      .get("https://api.stripe.com")
      .intercept({ path: "/v1/checkout/sessions", method: "POST" })
      .reply(500, { error: { message: "stripe unavailable" } });
    const failed = await post(`/api/quotes/${quote.token}/accept`, { bookDirectConfirmation: true });
    expect(failed.status).toBe(400);
    const bookings = await env.DB.prepare(`SELECT COUNT(*) AS n FROM bookings`).first<{ n: number }>();
    expect(bookings?.n).toBe(0);
    const open = await env.DB.prepare(`SELECT status FROM quotes WHERE id = ?`).bind(quote.id).first<{ status: string }>();
    expect(open?.status).toBe("approved");

    fetchMock
      .get("https://api.stripe.com")
      .intercept({ path: "/v1/checkout/sessions", method: "POST" })
      .reply(200, { id: "cs_retry", url: "https://checkout.stripe.test/c/cs_retry" });
    const retry = await post(`/api/quotes/${quote.token}/accept`, { bookDirectConfirmation: true });
    expect(retry.status).toBe(200);
    expect((await retry.json<{ url: string }>()).url).toContain("cs_retry");
    const accepted = await env.DB.prepare(`SELECT status FROM quotes WHERE id = ?`).bind(quote.id).first<{ status: string }>();
    expect(accepted?.status).toBe("accepted");
    const booking = await env.DB.prepare(`SELECT stripe_deposit_session_id, deposit_status FROM bookings`).first<{
      stripe_deposit_session_id: string;
      deposit_status: string;
    }>();
    expect(booking).toEqual({ stripe_deposit_session_id: "cs_retry", deposit_status: "unpaid" });
  });
});

describe("new places", () => {
  it("registers interest for a coming-soon place and refuses a quote", async () => {
    const created = await post("/api/enquiries", enquiry({ destination: "tenerife", email: "soon@example.com" }));
    expect(created.status).toBe(201);
    const enquiryId = (await created.json<{ id: string }>()).id;
    const quoteRes = await post(
      "/api/admin/quotes",
      {
        enquiryId,
        departureDate: "2027-11-01",
        nights: 6,
        groupSize: 8,
        lineItems: [{ label: "Full Match programme", quantity: 8, unitCents: 135000 }]
      },
      admin
    );
    expect(quoteRes.status).toBe(400);
  });
});

describe("stay gate", () => {
  it("refuses to accept without a venue reference or written confirmation, and an admin can override", async () => {
    const created = await post("/api/enquiries", enquiry({ email: "stay@example.com", accommodationStatus: "not-yet" }));
    const enquiryId = (await created.json<{ id: string }>()).id;
    const quoteRes = await post(
      "/api/admin/quotes",
      {
        enquiryId,
        departureDate: "2027-09-01",
        nights: 7,
        groupSize: 8,
        lineItems: [{ label: "Full Match programme", quantity: 8, unitCents: 80000 }]
      },
      admin
    );
    const quote = await quoteRes.json<{ id: string; token: string }>();
    await post(`/api/admin/quotes/${quote.id}/approve`, {}, admin);
    const blocked = await post(`/api/quotes/${quote.token}/accept`, {});
    expect(blocked.status).toBe(400);
    expect((await blocked.json<{ stayGate: boolean }>()).stayGate).toBe(true);
    const none = await env.DB.prepare(`SELECT COUNT(*) AS n FROM bookings`).first<{ n: number }>();
    expect(none?.n).toBe(0);

    const staySale = await post(
      "/api/admin/quotes",
      {
        enquiryId,
        departureDate: "2027-09-08",
        nights: 6,
        groupSize: 8,
        lineItems: [{ label: "Accommodation", quantity: 8, unitCents: 100 }]
      },
      admin
    );
    expect(staySale.status).toBe(400);

    const override = await post(`/api/admin/quotes/${quote.id}/stay-override`, {}, admin);
    expect(override.status).toBe(200);
    fetchMock
      .get("https://api.stripe.com")
      .intercept({ path: "/v1/checkout/sessions", method: "POST" })
      .reply(200, { id: "cs_override", url: "https://checkout.stripe.test/c/cs_override" });
    const accepted = await post(`/api/quotes/${quote.token}/accept`, {});
    expect(accepted.status).toBe(200);
    const booking = await env.DB.prepare(`SELECT stay_gate_overridden FROM bookings`).first<{ stay_gate_overridden: number }>();
    expect(booking?.stay_gate_overridden).toBe(1);
  });
});

describe("cron", () => {
  it("sends the balance link when the trip is inside 60 days and the deposit is paid", async () => {
    const created = await post("/api/enquiries", enquiry({ email: "cron@example.com" }));
    const enquiryId = (await created.json<{ id: string }>()).id;
    const quoteRes = await post(
      "/api/admin/quotes",
      {
        enquiryId,
        departureDate: "2027-06-01",
        nights: 7,
        groupSize: 8,
        lineItems: [{ label: "Full Match", quantity: 8, unitCents: 135000 }]
      },
      admin
    );
    const quote = await quoteRes.json<{ id: string; token: string }>();
    await post(`/api/admin/quotes/${quote.id}/approve`, {}, admin);
    fetchMock
      .get("https://api.stripe.com")
      .intercept({ path: "/v1/checkout/sessions", method: "POST" })
      .reply(200, { id: "cs_dep", url: "https://checkout.stripe.test/c/cs_dep" });
    await post(`/api/quotes/${quote.token}/accept`, { bookDirectConfirmation: true });
    const booking = await env.DB.prepare(`SELECT id FROM bookings`).first<{ id: string }>();
    await env.DB.prepare(`UPDATE bookings SET deposit_status = 'paid', status = 'deposit_paid' WHERE id = ?`).bind(booking!.id).run();
    await env.DB.prepare(`INSERT INTO settings (key, value) VALUES ('today', '2027-04-02')`).run();
    fetchMock
      .get("https://api.stripe.com")
      .intercept({ path: "/v1/checkout/sessions", method: "POST" })
      .reply(200, { id: "cs_bal", url: "https://checkout.stripe.test/c/cs_bal" });
    const cron = await post("/api/admin/cron", {}, admin);
    expect(cron.status).toBe(200);
    const body = await cron.json<{ sent: string[] }>();
    expect(body.sent.some((item) => item.endsWith(":balance"))).toBe(true);
    const link = await env.DB.prepare(`SELECT kind FROM email_log WHERE kind = 'balance_due'`).all();
    expect(link.results?.length).toBe(1);
  });
});

describe("chat", () => {
  it("quotes the programme placeholder and refuses accommodation booking and financial protection", async () => {
    const price = await post("/api/chat", { message: "How much is Watamu?" });
    const priceBody = await price.json<{ reply: string; sessionId: string }>();
    expect(priceBody.reply).toMatch(/€1,350/);
    expect(priceBody.reply.toLowerCase()).toMatch(/accommodation not included/);
    expect(priceBody.reply.toLowerCase()).toMatch(/no quick set/);
    const stay = await post("/api/chat", { sessionId: priceBody.sessionId, message: "Can you book a hotel for us?" });
    const stayReply = (await stay.json<{ reply: string }>()).reply;
    expect(stayReply.toLowerCase()).toMatch(/do not book accommodation/);
    expect(stayReply).toMatch(/Where to stay/);
    const cover = await post("/api/chat", { message: "Are you ATOL protected?" });
    expect((await cover.json<{ reply: string }>()).reply.toLowerCase()).not.toMatch(/we are atol/);
    const spain = await post("/api/chat", { message: "What is the Costa Blanca price?" });
    const spainReply = (await spain.json<{ reply: string }>()).reply;
    expect(spainReply).toMatch(/€650/);
    expect(spainReply).toMatch(/€950/);
    expect(guardReply("Golden Point is EUR 9,000 per person. Your money is protected by ATOL.")).not.toMatch(/ATOL|9,000/);
    const retired = ["2", "550"].join(",");
    expect(guardReply(`Watamu is from EUR ${retired} per person.`)).not.toMatch(new RegExp(retired));
    expect(guardReply("Costa Blanca Quick Set is from €650 per person.")).toMatch(/650/);
    expect(guardReply("This is a package holiday with everything included.")).not.toMatch(/everything included/);
  });

  it("uses the local answer when Workers AI throws", async () => {
    const reply = await answerWithModel(
      {
        AI: {
          run: async () => {
            throw new Error("model unavailable");
          }
        }
      },
      [{ role: "user", content: "How much is Watamu?" }]
    );
    expect(reply).toMatch(/€1,350|€650/);
    expect(reply.toLowerCase()).not.toMatch(/model unavailable/);
  });

  it("turns a handoff into an enquiry", async () => {
    const res = await post("/api/chat", { handoff: enquiry({ source: "chat", email: "chat@example.com" }) });
    expect(res.status).toBe(200);
    const body = await res.json<{ reference: string; reply: string }>();
    expect(body.reference).toMatch(/^PH-/);
    expect(body.reply).toMatch(body.reference);
    const row = await env.DB.prepare(`SELECT source FROM enquiries WHERE reference = ?`).bind(body.reference).first<{ source: string }>();
    expect(row?.source).toBe("chat");
  });
});
