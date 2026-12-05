import {
  ADD_ONS,
  ADD_ON_LABEL,
  DESTINATIONS,
  DESTINATION_LABEL,
  FORMATS,
  FORMAT_LABEL,
  OCCASIONS,
  canQuoteDestination,
  canonicalAddOn,
  formatAllowsDestination,
  isStayOrTransportSale,
  type AddOnId,
  type DestinationId,
  type FormatId,
  MIN_GROUP,
  MAX_GROUP
} from "./catalog";
import { answerWithModel } from "./chat";
import { runCron } from "./cron";
import { enquiryGuestMail, enquiryOpsMail, quoteReadyMail, depositPaidMail, sendMail } from "./email";
import { balanceDueDays, depositPercent, siteUrl, type Env } from "./env";
import { openApi } from "./openapi";
import { createCheckout, verifyStripeSignature } from "./stripe";
import { programmeNotice, quoteDefaultDays, stayGateRequired } from "../../src/data/offer";
import { daysUntil, euros, hmacHex, id, isoNow, json, timingSafeEqual, todayUTC, token } from "./util";

interface EnquiryBody {
  destination?: string;
  format?: string;
  datesOrMonth?: string;
  groupSize?: number;
  occasion?: string;
  addOns?: string[];
  budget?: string;
  name?: string;
  email?: string;
  whatsapp?: string;
  notes?: string;
  accommodationStatus?: string;
  consent?: boolean;
  turnstileToken?: string;
  source?: string;
}

export async function handleRequest(request: Request, env: Env): Promise<Response> {
  const url = new URL(request.url);
  if (request.method === "OPTIONS") return new Response(null, { status: 204 });
  try {
    if (url.pathname === "/api/health") return json({ ok: true, service: "padel-holidays-api" });
    if (url.pathname === "/api/openapi.json") return json(openApi(siteUrl(env)));
    if (url.pathname === "/api/enquiries" && request.method === "POST") return await createEnquiry(request, env);
    if (url.pathname === "/api/chat" && request.method === "POST") return await chat(request, env);
    if (url.pathname === "/api/stripe/webhook" && request.method === "POST") return await stripeWebhook(request, env);
    const quote = url.pathname.match(/^\/api\/quotes\/([^/]+)$/);
    if (quote && request.method === "GET") return await publicQuote(quote[1], env);
    const accept = url.pathname.match(/^\/api\/quotes\/([^/]+)\/accept$/);
    if (accept && request.method === "POST") return await acceptQuote(accept[1], request, env);
    if (url.pathname.startsWith("/api/admin")) return await admin(request, env, url);
    return json({ error: "Not found" }, 404);
  } catch (error) {
    const message = error instanceof Error ? error.message : "Something went wrong";
    const status = message === "Stripe is not configured" ? 503 : 400;
    return json({ error: message }, status);
  }
}

export async function handleScheduled(env: Env) {
  const today = await currentDay(env);
  return runCron(env, today);
}

async function currentDay(env: Env) {
  if (env.ENVIRONMENT === "test") {
    const row = await env.DB.prepare(`SELECT value FROM settings WHERE key = 'today'`).first<{ value: string }>();
    if (row?.value) return row.value;
  }
  return todayUTC();
}

async function createEnquiry(request: Request, env: Env) {
  if (!(await rateOk(request, env))) return json({ error: "Too many enquiries from this network. Try again later." }, 429);
  const body = (await request.json().catch(() => null)) as EnquiryBody | null;
  if (!body) return json({ error: "Send JSON" }, 400);
  const errors = validateEnquiry(body);
  if (Object.keys(errors).length) return json({ error: "Check the form", fields: errors }, 400);
  if (!(await verifyTurnstile(env, body.turnstileToken || "", request.headers.get("cf-connecting-ip")))) {
    return json({ error: "Turnstile check failed" }, 400);
  }
  const destination = body.destination as DestinationId;
  const format = body.format as FormatId;
  const addOns = (body.addOns ?? []).map((item) => canonicalAddOn(item)).filter((item): item is AddOnId => item !== null);
  const enquiryId = id();
  const year = new Date().getUTCFullYear();
  const reference = await nextReference(env, year);
  const created = isoNow();
  await env.DB.prepare(
    `INSERT INTO enquiries (id, reference, destination, format, dates_or_month, group_size, occasion, add_ons, budget, name, email, whatsapp, notes, accommodation_status, consent, source, status, created_at)
     VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, 1, ?, 'new', ?)`
  )
    .bind(
      enquiryId,
      reference,
      destination,
      format,
      body.datesOrMonth!.trim(),
      Number(body.groupSize),
      body.occasion,
      JSON.stringify(addOns),
      blank(body.budget),
      body.name!.trim(),
      body.email!.trim().toLowerCase(),
      body.whatsapp!.trim(),
      blank(body.notes),
      blank(body.accommodationStatus),
      body.source === "chat" ? "chat" : "web",
      created
    )
    .run();
  const enquiry = {
    id: enquiryId,
    reference,
    name: body.name!.trim(),
    email: body.email!.trim().toLowerCase(),
    group_size: Number(body.groupSize),
    dates_or_month: body.datesOrMonth!.trim(),
    destinationLabel: DESTINATION_LABEL[destination],
    formatLabel: FORMAT_LABEL[format],
    occasion: body.occasion!
  };
  await sendMail(env, enquiryGuestMail(env, enquiry));
  await sendMail(env, enquiryOpsMail(env, {
    ...enquiry,
    addOns: addOns.map((item) => ADD_ON_LABEL[item]).join(", "),
    notes: body.notes?.trim() || "",
    accommodation: body.accommodationStatus?.trim() || "Not given",
    whatsapp: body.whatsapp!.trim(),
    budget: body.budget?.trim() || ""
  }));
  const record = await getEnquiry(env, enquiryId);
  await notifyWebhook(env, record);
  return json({ reference, id: enquiryId }, 201);
}

function validateEnquiry(body: EnquiryBody) {
  const fields: Record<string, string> = {};
  if (!body.destination || !(DESTINATIONS as readonly string[]).includes(body.destination)) fields.destination = "Choose a destination";
  if (!body.format || !(FORMATS as readonly string[]).includes(body.format)) fields.format = "Choose a format";
  if (body.destination && body.format && (DESTINATIONS as readonly string[]).includes(body.destination) && (FORMATS as readonly string[]).includes(body.format)) {
    if (!formatAllowsDestination(body.format as FormatId, body.destination as DestinationId)) {
      fields.format = "Quick Set is not offered in Watamu";
    }
  }
  if (!body.datesOrMonth || body.datesOrMonth.trim().length < 2) fields.datesOrMonth = "Give a date or a month";
  const size = Number(body.groupSize);
  if (!Number.isInteger(size) || size < MIN_GROUP || size > MAX_GROUP) fields.groupSize = `Minimum group is ${MIN_GROUP}`;
  if (!body.occasion || !(OCCASIONS as readonly string[]).includes(body.occasion)) fields.occasion = "Choose an occasion";
  if (!body.name || body.name.trim().length < 2) fields.name = "Name is required";
  if (!body.email || !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(body.email)) fields.email = "A real email is required";
  if (!body.whatsapp || body.whatsapp.trim().length < 6) fields.whatsapp = "WhatsApp number is required";
  if (body.consent !== true) fields.consent = "Consent is required";
  if (body.addOns && !Array.isArray(body.addOns)) fields.addOns = "Add-ons must be a list";
  if (body.accommodationStatus && !["booked", "book-direct", "not-yet"].includes(body.accommodationStatus)) {
    fields.accommodationStatus = "Say whether accommodation is booked";
  }
  return fields;
}

async function verifyTurnstile(env: Env, tokenValue: string, ip: string | null) {
  if (!env.TURNSTILE_SECRET_KEY) {
    return env.ENVIRONMENT === "test" || env.ENVIRONMENT === "development";
  }
  const body = new URLSearchParams();
  body.set("secret", env.TURNSTILE_SECRET_KEY);
  body.set("response", tokenValue);
  if (ip) body.set("remoteip", ip);
  const res = await fetch("https://challenges.cloudflare.com/turnstile/v0/siteverify", { method: "POST", body });
  const payload = (await res.json().catch(() => ({}))) as { success?: boolean };
  return Boolean(payload.success);
}

async function rateOk(request: Request, env: Env) {
  if (!env.RATE_LIMIT) return true;
  const ip = request.headers.get("cf-connecting-ip") || "unknown";
  const key = `enquiry:${ip}:${todayUTC()}`;
  const current = Number((await env.RATE_LIMIT.get(key)) || "0");
  if (current >= 8) return false;
  await env.RATE_LIMIT.put(key, String(current + 1), { expirationTtl: 60 * 60 * 24 });
  return true;
}

async function nextReference(env: Env, year: number) {
  const name = `enquiry-${year}`;
  const row = await env.DB.prepare(
    `INSERT INTO counters (name, value) VALUES (?, 1)
     ON CONFLICT(name) DO UPDATE SET value = value + 1
     RETURNING value`
  )
    .bind(name)
    .first<{ value: number }>();
  return `PH-${year}-${String(row?.value ?? 1).padStart(3, "0")}`;
}

async function getEnquiry(env: Env, enquiryId: string) {
  return env.DB.prepare(`SELECT * FROM enquiries WHERE id = ?`).bind(enquiryId).first<Record<string, unknown>>();
}

async function notifyWebhook(env: Env, enquiry: Record<string, unknown> | null) {
  if (!env.ENQUIRY_WEBHOOK_URL || !enquiry) return;
  const body = JSON.stringify({ type: "enquiry.created", enquiry });
  const headers: Record<string, string> = { "content-type": "application/json" };
  if (env.ENQUIRY_WEBHOOK_SECRET) headers["x-ph-signature"] = await hmacHex(env.ENQUIRY_WEBHOOK_SECRET, body);
  await fetch(env.ENQUIRY_WEBHOOK_URL, { method: "POST", headers, body }).catch(() => undefined);
}

async function publicQuote(quoteToken: string, env: Env) {
  const quote = await env.DB.prepare(
    `SELECT q.*, e.reference, e.destination, e.format, e.name, e.email, e.dates_or_month, e.occasion
     FROM quotes q JOIN enquiries e ON e.id = q.enquiry_id WHERE q.token = ?`
  )
    .bind(quoteToken)
    .first<QuoteRow>();
  if (!quote || quote.status === "draft") return json({ error: "Quote not available" }, 404);
  const booking = await env.DB.prepare(`SELECT id, status, deposit_status, balance_status, pay_kind FROM bookings WHERE quote_id = ?`)
    .bind(quote.id)
    .first();
  const today = await currentDay(env);
  const until = daysUntil(today, quote.departure_date);
  const fullNow = until < balanceDueDays(env);
  const percent = depositPercent(env);
  const dueNow = fullNow ? quote.total_cents : Math.round((quote.total_cents * percent) / 100);
  return json({
    reference: quote.reference,
    status: quote.status,
    destination: DESTINATION_LABEL[quote.destination as DestinationId] ?? quote.destination,
    format: FORMAT_LABEL[quote.format as FormatId] ?? quote.format,
    departureDate: quote.departure_date,
    nights: quote.nights,
    days: quote.nights,
    groupSize: quote.group_size,
    perPerson: euros(quote.per_person_cents),
    perPersonCents: quote.per_person_cents,
    total: euros(quote.total_cents),
    totalCents: quote.total_cents,
    lineItems: JSON.parse(quote.line_items),
    addOns: JSON.parse(quote.add_ons),
    notes: quote.notes,
    dueNow: euros(dueNow),
    dueNowCents: dueNow,
    payKind: fullNow ? "full" : "deposit",
    depositPercent: fullNow ? 100 : percent,
    currency: "EUR",
    flightsIncluded: false,
    cancellation: "Deposit is non-refundable. Within 60 days of departure the programme price is charged in full. Booking conditions are still a draft for a lawyer.",
    programmeNotice,
    stayGateRequired: stayGateRequired(today),
    priceNote: "per person, accommodation not included",
    booking
  });
}

async function acceptQuote(quoteToken: string, request: Request, env: Env) {
  const quote = await env.DB.prepare(
    `SELECT q.*, e.reference, e.email, e.name, e.destination FROM quotes q JOIN enquiries e ON e.id = q.enquiry_id WHERE q.token = ?`
  )
    .bind(quoteToken)
    .first<QuoteRow>();
  if (!quote || quote.status !== "approved") return json({ error: "This quote cannot be accepted" }, 409);
  const today = await currentDay(env);
  const payload = (await request.json().catch(() => ({}))) as {
    venueBookingReference?: string;
    bookDirectConfirmation?: boolean;
  };
  const venueRef = String(payload.venueBookingReference || "").trim();
  const bookDirect = payload.bookDirectConfirmation === true;
  const overridden = Number(quote.stay_gate_override) === 1;
  if (stayGateRequired(today) && !overridden && venueRef.length < 3 && !bookDirect) {
    return json(
      {
        error: "Before 6 April 2027, send a venue booking reference or confirm in writing that you will book accommodation direct.",
        stayGate: true
      },
      400
    );
  }
  const fullNow = daysUntil(today, quote.departure_date) < balanceDueDays(env);
  const percent = depositPercent(env);
  const dueNow = fullNow ? quote.total_cents : Math.round((quote.total_cents * percent) / 100);
  const balance = quote.total_cents - (fullNow ? quote.total_cents : dueNow);
  const kind = fullNow ? "full" : "deposit";
  const amount = kind === "full" ? quote.total_cents : dueNow;
  const bookingId = id();
  // Checkout first. A Stripe failure must leave the quote approved so the guest can retry.
  const checkout = await createCheckout(env, {
    amountCents: amount,
    name: `Padel Holidays padel programme ${kind === "full" ? "payment" : "deposit"} ${quote.reference}`,
    email: quote.email,
    successUrl: `${siteUrl(env)}/q/${quoteToken}?paid=1`,
    cancelUrl: `${siteUrl(env)}/q/${quoteToken}?cancelled=1`,
    bookingId,
    kind,
    reference: quote.reference
  });
  const created = isoNow();
  await env.DB.batch([
    env.DB.prepare(
      `INSERT INTO bookings (id, quote_id, enquiry_id, reference, departure_date, nights, group_size, currency, total_cents, deposit_cents, balance_cents, deposit_status, balance_status, status, pay_kind, stripe_deposit_session_id, venue_booking_reference, book_direct_confirmed, stay_gate_overridden, accepted_at, created_at)
       VALUES (?, ?, ?, ?, ?, ?, ?, 'eur', ?, ?, ?, 'unpaid', ?, 'accepted', ?, ?, ?, ?, ?, ?, ?)`
    ).bind(
      bookingId,
      quote.id,
      quote.enquiry_id,
      quote.reference,
      quote.departure_date,
      quote.nights,
      quote.group_size,
      quote.total_cents,
      fullNow ? quote.total_cents : dueNow,
      fullNow ? 0 : balance,
      "unpaid",
      kind,
      checkout.id,
      venueRef || null,
      bookDirect ? 1 : 0,
      overridden ? 1 : 0,
      created,
      created
    ),
    env.DB.prepare(`UPDATE quotes SET status = 'accepted' WHERE id = ? AND status = 'approved'`).bind(quote.id),
    env.DB.prepare(`UPDATE enquiries SET status = 'accepted' WHERE id = ?`).bind(quote.enquiry_id)
  ]);
  return json({ url: checkout.url, bookingId });
}

async function stripeWebhook(request: Request, env: Env) {
  const raw = await request.text();
  if (!env.STRIPE_WEBHOOK_SECRET) return json({ error: "Webhook secret is not set" }, 503);
  const header = request.headers.get("stripe-signature") || "";
  if (!(await verifyStripeSignature(env.STRIPE_WEBHOOK_SECRET, header, raw))) return json({ error: "Bad signature" }, 400);
  const event = JSON.parse(raw) as {
    id: string;
    type: string;
    data?: { object?: { id?: string; payment_status?: string; metadata?: Record<string, string> } };
  };
  const inserted = await env.DB.prepare(`INSERT INTO stripe_events (id, received_at) VALUES (?, ?)`)
    .bind(event.id, isoNow())
    .run()
    .then(() => true)
    .catch(() => false);
  if (!inserted) return json({ received: true, duplicate: true });
  if (event.type !== "checkout.session.completed") return json({ received: true });
  const session = event.data?.object;
  if (!session || session.payment_status !== "paid") return json({ received: true, ignored: true });
  const bookingId = session.metadata?.booking_id;
  const kind = session.metadata?.kind;
  if (!bookingId) return json({ received: true, ignored: true });
  const booking = await env.DB.prepare(`SELECT * FROM bookings WHERE id = ?`).bind(bookingId).first<BookingRow>();
  if (!booking) return json({ received: true, missing: true });
  const paidAt = isoNow();
  if (kind === "balance") {
    await env.DB.prepare(`UPDATE bookings SET balance_status = 'paid', balance_paid_at = ?, status = 'balance_paid', stripe_balance_session_id = ? WHERE id = ?`)
      .bind(paidAt, session.id ?? booking.stripe_balance_session_id, booking.id)
      .run();
  } else if (kind === "full") {
    await env.DB.prepare(`UPDATE bookings SET deposit_status = 'paid', balance_status = 'paid', deposit_paid_at = ?, balance_paid_at = ?, status = 'balance_paid' WHERE id = ?`)
      .bind(paidAt, paidAt, booking.id)
      .run();
  } else {
    await env.DB.prepare(`UPDATE bookings SET deposit_status = 'paid', deposit_paid_at = ?, status = 'deposit_paid' WHERE id = ?`)
      .bind(paidAt, booking.id)
      .run();
  }
  const enquiry = await env.DB.prepare(`SELECT email, name FROM enquiries WHERE id = ?`).bind(booking.enquiry_id).first<{ email: string; name: string }>();
  const alreadySettled = kind === "balance" ? booking.balance_status === "paid" : booking.deposit_status === "paid";
  if (enquiry && !alreadySettled) {
    const amount = kind === "balance" ? booking.balance_cents : kind === "full" ? booking.total_cents : booking.deposit_cents;
    await sendMail(env, depositPaidMail(env, {
      email: enquiry.email,
      name: enquiry.name,
      reference: booking.reference,
      amountCents: amount,
      enquiryId: booking.enquiry_id,
      bookingId: booking.id
    }));
    await env.DB.prepare(`UPDATE enquiries SET status = ? WHERE id = ?`).bind(kind === "deposit" ? "deposit_paid" : "balance_paid", booking.enquiry_id).run();
  }
  return json({ received: true });
}

async function chat(request: Request, env: Env) {
  const body = (await request.json().catch(() => null)) as {
    sessionId?: string;
    message?: string;
    handoff?: EnquiryBody;
  } | null;
  if (!body) return json({ error: "Send JSON" }, 400);
  let sessionId = body.sessionId;
  if (!sessionId) {
    sessionId = id();
    await env.DB.prepare(`INSERT INTO chat_sessions (id, created_at) VALUES (?, ?)`).bind(sessionId, isoNow()).run();
  } else {
    const existing = await env.DB.prepare(`SELECT id FROM chat_sessions WHERE id = ?`).bind(sessionId).first();
    if (!existing) await env.DB.prepare(`INSERT INTO chat_sessions (id, created_at) VALUES (?, ?)`).bind(sessionId, isoNow()).run();
  }
  if (body.handoff) {
    const synthetic = new Request(request.url, {
      method: "POST",
      headers: request.headers,
      body: JSON.stringify({ ...body.handoff, source: "chat", consent: body.handoff.consent })
    });
    const created = await createEnquiry(synthetic, env);
    const payload = (await created.json()) as { reference?: string; error?: string };
    if (!created.ok) return json(payload, created.status);
    await env.DB.prepare(`UPDATE chat_sessions SET enquiry_id = (SELECT id FROM enquiries WHERE reference = ?) WHERE id = ?`)
      .bind(payload.reference, sessionId)
      .run();
    const reply = `Got it. Reference ${payload.reference}. A person checks the quote before any payment link. Nothing was charged.`;
    await logChat(env, sessionId, "assistant", reply);
    return json({ sessionId, reply, reference: payload.reference });
  }
  const message = (body.message || "").trim();
  if (message.length < 1 || message.length > 2000) return json({ error: "Write a message" }, 400);
  await logChat(env, sessionId, "user", message);
  const history = await env.DB.prepare(`SELECT role, content FROM chat_messages WHERE session_id = ? ORDER BY created_at ASC LIMIT 12`)
    .bind(sessionId)
    .all<{ role: string; content: string }>();
  const reply = await answerWithModel(env, history.results ?? [{ role: "user", content: message }]);
  await logChat(env, sessionId, "assistant", reply);
  return json({ sessionId, reply });
}

async function logChat(env: Env, sessionId: string, role: string, content: string) {
  await env.DB.prepare(`INSERT INTO chat_messages (id, session_id, role, content, created_at) VALUES (?, ?, ?, ?, ?)`)
    .bind(id(), sessionId, role, content, isoNow())
    .run();
}

async function admin(request: Request, env: Env, url: URL) {
  if (!env.ADMIN_API_TOKEN || !timingSafeEqual(request.headers.get("authorization") || "", `Bearer ${env.ADMIN_API_TOKEN}`)) {
    return json({ error: "Unauthorised" }, 401);
  }
  if (url.pathname === "/api/admin/summary" && request.method === "GET") {
    const enquiries = await env.DB.prepare(`SELECT COUNT(*) AS n FROM enquiries`).first<{ n: number }>();
    const quotes = await env.DB.prepare(`SELECT COUNT(*) AS n FROM quotes`).first<{ n: number }>();
    const bookings = await env.DB.prepare(`SELECT COUNT(*) AS n FROM bookings`).first<{ n: number }>();
    const paid = await env.DB.prepare(`SELECT COUNT(*) AS n FROM bookings WHERE deposit_status = 'paid'`).first<{ n: number }>();
    return json({ enquiries: enquiries?.n ?? 0, quotes: quotes?.n ?? 0, bookings: bookings?.n ?? 0, depositsPaid: paid?.n ?? 0 });
  }
  if (url.pathname === "/api/admin/enquiries" && request.method === "GET") {
    const rows = await env.DB.prepare(`SELECT * FROM enquiries ORDER BY created_at DESC LIMIT 200`).all();
    return json({ enquiries: rows.results ?? [] });
  }
  if (url.pathname === "/api/admin/quotes" && request.method === "GET") {
    const rows = await env.DB.prepare(`SELECT q.*, e.reference, e.name, e.email FROM quotes q JOIN enquiries e ON e.id = q.enquiry_id ORDER BY q.created_at DESC LIMIT 200`).all();
    return json({ quotes: rows.results ?? [] });
  }
  if (url.pathname === "/api/admin/bookings" && request.method === "GET") {
    const rows = await env.DB.prepare(`SELECT b.*, e.name, e.email, e.destination FROM bookings b JOIN enquiries e ON e.id = b.enquiry_id ORDER BY b.created_at DESC LIMIT 200`).all();
    return json({ bookings: rows.results ?? [] });
  }
  if (url.pathname === "/api/admin/quotes" && request.method === "POST") return createQuote(request, env);
  const approve = url.pathname.match(/^\/api\/admin\/quotes\/([^/]+)\/approve$/);
  if (approve && request.method === "POST") return approveQuote(approve[1], env);
  const stayOverride = url.pathname.match(/^\/api\/admin\/quotes\/([^/]+)\/stay-override$/);
  if (stayOverride && request.method === "POST") {
    const updated = await env.DB.prepare(`UPDATE quotes SET stay_gate_override = 1 WHERE id = ?`).bind(stayOverride[1]).run();
    if (!updated.meta.changes) return json({ error: "Quote not found" }, 404);
    return json({ id: stayOverride[1], stayGateOverride: true });
  }
  const balance = url.pathname.match(/^\/api\/admin\/bookings\/([^/]+)\/balance-link$/);
  if (balance && request.method === "POST") return manualBalance(balance[1], env);
  if (url.pathname === "/api/admin/cron" && request.method === "POST" && env.ENVIRONMENT === "test") {
    return json(await handleScheduled(env));
  }
  return json({ error: "Not found" }, 404);
}

interface LineItem {
  label: string;
  quantity: number;
  unitCents: number;
}
interface AddOnLine {
  label: string;
  cents: number;
}

async function createQuote(request: Request, env: Env) {
  const body = (await request.json().catch(() => null)) as {
    enquiryId?: string;
    departureDate?: string;
    nights?: number;
    groupSize?: number;
    perPersonCents?: number;
    lineItems?: LineItem[];
    addOns?: AddOnLine[];
    notes?: string;
  } | null;
  if (!body?.enquiryId || !body.departureDate || !/^\d{4}-\d{2}-\d{2}$/.test(body.departureDate)) {
    return json({ error: "enquiryId and departureDate (YYYY-MM-DD) are required" }, 400);
  }
  const enquiry = await env.DB.prepare(`SELECT * FROM enquiries WHERE id = ?`).bind(body.enquiryId).first<{ id: string; group_size: number; reference: string; destination: string }>();
  if (!enquiry) return json({ error: "Enquiry not found" }, 404);
  if (!canQuoteDestination(enquiry.destination)) {
    return json({ error: "This place is not open for a quote yet. We can register interest only." }, 400);
  }
  const lineItems = Array.isArray(body.lineItems) ? body.lineItems : [];
  const addOns = Array.isArray(body.addOns) ? body.addOns : [];
  if (!lineItems.length) return json({ error: "Add at least one line item" }, 400);
  const soldStay = [...lineItems.map((item) => item.label), ...addOns.map((item) => item.label)].find((label) => isStayOrTransportSale(label || ""));
  if (soldStay) return json({ error: "Quotes can contain programme services only. Accommodation, flights, airport transfers, breakfast and car hire are not sold." }, 400);
  const itemsTotal = lineItems.reduce((sum, item) => sum + Math.round(item.quantity) * Math.round(item.unitCents), 0);
  const addOnTotal = addOns.reduce((sum, item) => sum + Math.round(item.cents || 0), 0);
  const total = itemsTotal + addOnTotal;
  if (total <= 0) return json({ error: "Total must be more than zero" }, 400);
  const groupSize = Number(body.groupSize || enquiry.group_size);
  const perPerson = Number(body.perPersonCents || Math.round(total / groupSize));
  const quoteId = id();
  const quoteToken = token();
  await env.DB.prepare(
    `INSERT INTO quotes (id, enquiry_id, token, departure_date, nights, group_size, currency, per_person_cents, line_items, add_ons, total_cents, notes, status, created_at)
     VALUES (?, ?, ?, ?, ?, ?, 'eur', ?, ?, ?, ?, ?, 'draft', ?)`
  )
    .bind(
      quoteId,
      enquiry.id,
      quoteToken,
      body.departureDate,
      Number(body.nights || quoteDefaultDays),
      groupSize,
      perPerson,
      JSON.stringify(lineItems),
      JSON.stringify(addOns),
      total,
      blank(body.notes),
      isoNow()
    )
    .run();
  await env.DB.prepare(`UPDATE enquiries SET status = 'quoted' WHERE id = ?`).bind(enquiry.id).run();
  return json({ id: quoteId, token: quoteToken, status: "draft", totalCents: total, url: `${siteUrl(env)}/q/${quoteToken}` }, 201);
}

async function approveQuote(quoteId: string, env: Env) {
  const quote = await env.DB.prepare(
    `SELECT q.*, e.email, e.name, e.reference FROM quotes q JOIN enquiries e ON e.id = q.enquiry_id WHERE q.id = ?`
  )
    .bind(quoteId)
    .first<QuoteRow>();
  if (!quote) return json({ error: "Quote not found" }, 404);
  if (quote.status === "draft") {
    await env.DB.prepare(`UPDATE quotes SET status = 'approved', owner_approved_at = ? WHERE id = ?`).bind(isoNow(), quote.id).run();
  }
  const url = `${siteUrl(env)}/q/${quote.token}`;
  await sendMail(env, quoteReadyMail(env, {
    email: quote.email,
    name: quote.name,
    reference: quote.reference,
    url,
    totalCents: quote.total_cents,
    perPersonCents: quote.per_person_cents,
    enquiryId: quote.enquiry_id
  }));
  return json({ id: quote.id, status: "approved", url });
}

async function manualBalance(bookingId: string, env: Env) {
  const booking = await env.DB.prepare(
    `SELECT b.*, e.email, e.name FROM bookings b JOIN enquiries e ON e.id = b.enquiry_id WHERE b.id = ?`
  )
    .bind(bookingId)
    .first<BookingRow & { email: string; name: string }>();
  if (!booking) return json({ error: "Booking not found" }, 404);
  if (booking.balance_cents <= 0 || booking.balance_status === "paid") return json({ error: "No balance due" }, 409);
  const checkout = await createCheckout(env, {
    amountCents: booking.balance_cents,
    name: `Padel Holidays padel programme balance ${booking.reference}`,
    email: booking.email,
    successUrl: `${siteUrl(env)}/q/balance?paid=1`,
    cancelUrl: `${siteUrl(env)}/enquire`,
    bookingId: booking.id,
    kind: "balance",
    reference: booking.reference
  });
  await env.DB.prepare(`UPDATE bookings SET stripe_balance_session_id = ?, balance_status = 'link_sent' WHERE id = ?`).bind(checkout.id, booking.id).run();
  return json({ url: checkout.url });
}

function blank(value: string | undefined) {
  const trimmed = value?.trim();
  return trimmed ? trimmed : null;
}

interface QuoteRow {
  id: string;
  enquiry_id: string;
  token: string;
  departure_date: string;
  nights: number;
  group_size: number;
  per_person_cents: number;
  line_items: string;
  add_ons: string;
  total_cents: number;
  notes: string | null;
  status: string;
  stay_gate_override?: number;
  reference: string;
  destination: DestinationId;
  format: FormatId;
  name: string;
  email: string;
}

interface BookingRow {
  id: string;
  quote_id: string;
  enquiry_id: string;
  reference: string;
  departure_date: string;
  nights: number;
  group_size: number;
  total_cents: number;
  deposit_cents: number;
  balance_cents: number;
  deposit_status: string;
  balance_status: string;
  status: string;
  pay_kind: string;
  stripe_deposit_session_id: string | null;
  stripe_balance_session_id: string | null;
}
