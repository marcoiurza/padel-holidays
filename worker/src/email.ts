import type { Env } from "./env";
import { programmeNotice } from "../../src/data/offer";
import { euros, firstName, id, isoNow } from "./util";

export interface Mail {
  to: string;
  subject: string;
  html: string;
  kind: string;
  enquiryId?: string | null;
  bookingId?: string | null;
}

function shell(env: Env, preheader: string, headline: string, body: string) {
  const address = env.COMPANY_ADDRESS || "[Registered office address to confirm]";
  const company = env.COMPANY_NAME || "Iurza Consulting Limited";
  return `<!doctype html><html lang="en-GB"><head><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1"><title>${escapeHtml(headline)}</title></head>
<body style="margin:0;padding:0;background:#F5EFE4;">
<div style="display:none;max-height:0;overflow:hidden;">${escapeHtml(preheader)}</div>
<table role="presentation" width="100%" cellpadding="0" cellspacing="0" style="background:#F5EFE4;"><tr><td align="center" style="padding:28px 12px;">
<table role="presentation" width="600" cellpadding="0" cellspacing="0" style="width:600px;max-width:600px;background:#FFFFFF;border-radius:22px;overflow:hidden;">
<tr><td style="background:#0F1B2D;padding:26px 36px;font:800 22px/1 'Helvetica Neue',Arial,sans-serif;letter-spacing:-.03em;color:#FFFFFF;">padel <span style="color:#D6F04A;">&#9679;</span> holidays</td></tr>
<tr><td style="background:#D6F04A;padding:10px 36px;font:800 12px/1.2 'Helvetica Neue',Arial,sans-serif;letter-spacing:.12em;color:#0F1B2D;text-transform:uppercase;">Padel programme only &nbsp;&#9679;&nbsp; You book the stay</td></tr>
<tr><td style="padding:34px 36px 8px;font:400 16px/1.6 'Helvetica Neue',Arial,sans-serif;color:#0F1B2D;">
<h1 style="margin:0 0 16px;font:800 40px/1.02 'Helvetica Neue',Arial,sans-serif;letter-spacing:-.03em;">${escapeHtml(headline)}</h1>
${body}
<p style="margin:22px 0 8px;color:#4A566A;font-size:14px;">I'm the Padel Holidays booking assistant. A person checks every price before a payment link goes out. Reply "human" if you want a person instead.</p>
</td></tr>
<tr><td style="padding:22px 36px 28px;border-top:1px solid #E6E1D6;font:400 12px/1.6 'Helvetica Neue',Arial,sans-serif;color:#5C6B80;">
Padel Holidays · <a href="${escapeHtml(env.SITE_URL)}" style="color:#5C6B80;">padel-holidays.com</a><br>
${escapeHtml(company)} · ${escapeHtml(address)}<br>
hello@padel-holidays.com<br>
You are getting this because you asked about a padel programme, or a booking you accepted. ${escapeHtml(programmeNotice)}
</td></tr>
</table></td></tr></table></body></html>`;
}

function escapeHtml(value: string) {
  return value
    .replaceAll("&", "&amp;")
    .replaceAll("<", "&lt;")
    .replaceAll(">", "&gt;")
    .replaceAll('"', "&quot;");
}

function p(text: string) {
  return `<p style="margin:0 0 14px;">${text}</p>`;
}

export function enquiryGuestMail(env: Env, enquiry: EnquiryMail): Mail {
  const body = [
    p(`It sounds like you want ${escapeHtml(String(enquiry.group_size))} people on a ${escapeHtml(enquiry.formatLabel)} in ${escapeHtml(enquiry.destinationLabel)}, around ${escapeHtml(enquiry.dates_or_month)}, and you'd rather not become the travel agent.`),
    p(`Your reference is <b>${escapeHtml(enquiry.reference)}</b>. Keep it. A person approves every quote before any payment request goes out. Nothing is payable from this email.`),
    p("The quote will cover the padel programme only. Accommodation, flights, airport transfers, breakfast and car hire are booked direct. Private groups only, eight people minimum.")
  ].join("");
  return {
    to: enquiry.email,
    subject: `${enquiry.reference}: we have the group`,
    kind: "enquiry_guest",
    enquiryId: enquiry.id,
    html: shell(env, "We have the enquiry. No payment yet.", `Thanks, ${firstName(enquiry.name)}.`, body)
  };
}

export function enquiryOpsMail(env: Env, enquiry: EnquiryMail & { addOns: string; notes: string; whatsapp: string; budget: string; accommodation: string }): Mail {
  const body = `<table role="presentation" width="100%" style="border-collapse:collapse;">
    ${row("Reference", enquiry.reference)}
    ${row("Name", enquiry.name)}
    ${row("Email", enquiry.email)}
    ${row("WhatsApp", enquiry.whatsapp)}
    ${row("Destination", enquiry.destinationLabel)}
    ${row("Format", enquiry.formatLabel)}
    ${row("Dates", enquiry.dates_or_month)}
    ${row("Group", String(enquiry.group_size))}
    ${row("Occasion", enquiry.occasion)}
    ${row("Add-ons", enquiry.addOns || "None")}
    ${row("Stay", enquiry.accommodation || "Not given")}
    ${row("Budget", enquiry.budget || "Not given")}
    ${row("Notes", enquiry.notes || "None")}
  </table>
  <p style="margin:16px 0 0;font-size:14px;color:#4A566A;">Draft a quote in the admin API. Do not send a payment link until the owner has approved it.</p>`;
  return {
    to: env.NOTIFY_EMAIL,
    subject: `New enquiry ${enquiry.reference}`,
    kind: "enquiry_ops",
    enquiryId: enquiry.id,
    html: shell(env, "New group enquiry.", `New enquiry ${enquiry.reference}.`, body)
  };
}

export function quoteReadyMail(env: Env, input: { email: string; name: string; reference: string; url: string; totalCents: number; perPersonCents: number; enquiryId: string }): Mail {
  const body = [
    p(`The programme quote for ${escapeHtml(input.reference)} is ready. ${escapeHtml(euros(input.perPersonCents))} per person. ${escapeHtml(euros(input.totalCents))} for the group. Accommodation is not included.`),
    p(escapeHtml(programmeNotice)),
    p(`<a href="${escapeHtml(input.url)}" style="display:inline-block;background:#D6F04A;color:#0F1B2D;font-weight:700;text-decoration:none;padding:14px 22px;border-radius:999px;">Read the quote</a>`),
    p("The owner has approved this quote. A payment link appears only after you press Accept on that page. This email does not take money.")
  ].join("");
  return {
    to: input.email,
    subject: `${input.reference}: your quote`,
    kind: "quote_ready",
    enquiryId: input.enquiryId,
    html: shell(env, "Your quote is ready.", `Quote for ${firstName(input.name)}.`, body)
  };
}

export function depositPaidMail(env: Env, input: { email: string; name: string; reference: string; amountCents: number; enquiryId: string; bookingId: string }): Mail {
  const body = [
    p(`The programme payment for ${escapeHtml(input.reference)} is in: ${escapeHtml(euros(input.amountCents))}. We'll write again about the balance, if there is one.`),
    p(escapeHtml(programmeNotice))
  ].join("");
  return {
    to: input.email,
    subject: `${input.reference}: payment received`,
    kind: "deposit_paid",
    enquiryId: input.enquiryId,
    bookingId: input.bookingId,
    html: shell(env, "Payment received.", `Got it, ${firstName(input.name)}.`, body)
  };
}

export function balanceReminderMail(env: Env, input: { email: string; name: string; reference: string; days: number; due: string; kind: string; enquiryId: string; bookingId: string }): Mail {
  const body = p(`The programme balance for ${escapeHtml(input.reference)} is due on ${escapeHtml(input.due)}, ${input.days} days before the programme starts. No link in this email. The payment link comes on the due date. The deposit already paid stays with the booking.`);
  return {
    to: input.email,
    subject: `${input.reference}: balance due ${input.due}`,
    kind: input.kind,
    enquiryId: input.enquiryId,
    bookingId: input.bookingId,
    html: shell(env, "A balance date is coming.", `Heads up, ${firstName(input.name)}.`, body)
  };
}

export function balanceDueMail(env: Env, input: { email: string; name: string; reference: string; amountCents: number; url: string; enquiryId: string; bookingId: string }): Mail {
  const body = [
    p(`The balance for ${escapeHtml(input.reference)} is due. ${escapeHtml(euros(input.amountCents))}.`),
    p(`<a href="${escapeHtml(input.url)}" style="display:inline-block;background:#D6F04A;color:#0F1B2D;font-weight:700;text-decoration:none;padding:14px 22px;border-radius:999px;">Pay the balance</a>`)
  ].join("");
  return {
    to: input.email,
    subject: `${input.reference}: balance is due`,
    kind: "balance_due",
    enquiryId: input.enquiryId,
    bookingId: input.bookingId,
    html: shell(env, "The balance link is ready.", `Balance for ${firstName(input.name)}.`, body)
  };
}

export function preTripMail(env: Env, input: { email: string; name: string; reference: string; destination: string; enquiryId: string; bookingId: string }): Mail {
  const kenya = input.destination === "watamu";
  const entry = kenya
    ? "Kenya entry rules: VERIFY on GOV.UK before you fly. We are not stating the current rule in this email."
    : "Spain entry rules for your passports: VERIFY on the official advice for your country before you fly. We are not stating the current rule in this email.";
  const body = [
    p(`Three weeks out from ${escapeHtml(input.reference)}. Check flights (yours to book), the stay (yours to book), passport, the entry note below, and who has never played so the coach can group you.`),
    p(escapeHtml(entry)),
    p("Airport transfers are not in the programme. Book them direct. Pack a racket if you have one. The host will send the court meeting point.")
  ].join("");
  return {
    to: input.email,
    subject: `${input.reference}: before you fly`,
    kind: "pre_trip",
    enquiryId: input.enquiryId,
    bookingId: input.bookingId,
    html: shell(env, "Before you fly.", `Before the trip, ${firstName(input.name)}.`, body)
  };
}

export function postTripMail(env: Env, input: { email: string; name: string; reference: string; enquiryId: string; bookingId: string }): Mail {
  const body = p(`Thanks for coming on ${escapeHtml(input.reference)}. If you have a sentence about the week, reply to this email. We only publish a review with your name if you say we can. Who is organising next year?`);
  return {
    to: input.email,
    subject: `${input.reference}: how was it?`,
    kind: "post_trip",
    enquiryId: input.enquiryId,
    bookingId: input.bookingId,
    html: shell(env, "How was the week?", `Thanks, ${firstName(input.name)}.`, body)
  };
}

function row(label: string, value: string) {
  return `<tr><td style="padding:8px 8px 8px 0;border-top:1px solid #E6E1D6;font-weight:700;width:120px;">${escapeHtml(label)}</td><td style="padding:8px 0;border-top:1px solid #E6E1D6;">${escapeHtml(value)}</td></tr>`;
}

export interface EnquiryMail {
  id: string;
  reference: string;
  name: string;
  email: string;
  group_size: number;
  dates_or_month: string;
  destinationLabel: string;
  formatLabel: string;
  occasion: string;
}

export async function sendMail(env: Env, mail: Mail) {
  const mailId = id();
  let status = "queued";
  let providerId: string | null = null;
  if (env.RESEND_API_KEY) {
    try {
      const res = await fetch("https://api.resend.com/emails", {
        method: "POST",
        headers: {
          authorization: `Bearer ${env.RESEND_API_KEY}`,
          "content-type": "application/json"
        },
        body: JSON.stringify({
          from: env.EMAIL_FROM,
          to: [mail.to],
          subject: mail.subject,
          html: mail.html,
          reply_to: "hello@padel-holidays.com"
        })
      });
      const payload = (await res.json().catch(() => ({}))) as { id?: string };
      if (res.ok) {
        status = "sent";
        providerId = payload.id ?? null;
      } else {
        status = "failed";
      }
    } catch {
      status = "failed";
    }
  }
  await env.DB.prepare(
    `INSERT INTO email_log (id, booking_id, enquiry_id, kind, to_email, subject, html, status, provider_id, created_at)
     VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?)`
  )
    .bind(mailId, mail.bookingId ?? null, mail.enquiryId ?? null, mail.kind, mail.to, mail.subject, mail.html, status, providerId, isoNow())
    .run();
  return { id: mailId, status };
}
