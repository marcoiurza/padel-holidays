import type { Env } from "./env";
import { balanceDueMail, balanceReminderMail, postTripMail, preTripMail, sendMail } from "./email";
import { siteUrl } from "./env";
import { createCheckout } from "./stripe";
import { addDays, daysUntil, isoNow } from "./util";

interface DueBooking {
  id: string;
  enquiry_id: string;
  reference: string;
  departure_date: string;
  nights: number;
  total_cents: number;
  balance_cents: number;
  deposit_status: string;
  balance_status: string;
  status: string;
  email: string;
  name: string;
  destination: string;
}

export async function runCron(env: Env, today: string) {
  const sent: string[] = [];
  const rows = await env.DB.prepare(
    `SELECT b.*, e.email, e.name, e.destination
     FROM bookings b JOIN enquiries e ON e.id = b.enquiry_id
     WHERE b.status != 'cancelled'`
  ).all<DueBooking>();
  for (const booking of rows.results ?? []) {
    if (booking.deposit_status !== "paid") continue;
    const until = daysUntil(today, booking.departure_date);
    const balanceOpen = booking.balance_cents > 0 && booking.balance_status !== "paid";
    const back = addDays(booking.departure_date, booking.nights);
    if (balanceOpen && until <= 67 && until > 62) {
      if (await once(env, booking, "balance_reminder_67", today)) {
        await sendMail(env, balanceReminderMail(env, {
          email: booking.email, name: booking.name, reference: booking.reference,
          days: 60, due: addDays(booking.departure_date, -60), kind: "balance_reminder_67",
          enquiryId: booking.enquiry_id, bookingId: booking.id
        }));
        sent.push(`${booking.reference}:67`);
      }
    }
    if (balanceOpen && until <= 62 && until > 60) {
      if (await once(env, booking, "balance_reminder_62", today)) {
        await sendMail(env, balanceReminderMail(env, {
          email: booking.email, name: booking.name, reference: booking.reference,
          days: 60, due: addDays(booking.departure_date, -60), kind: "balance_reminder_62",
          enquiryId: booking.enquiry_id, bookingId: booking.id
        }));
        sent.push(`${booking.reference}:62`);
      }
    }
    if (balanceOpen && until <= 60 && until >= 0) {
      if (await once(env, booking, "balance_due", today)) {
        const checkout = await createCheckout(env, {
          amountCents: booking.balance_cents,
          name: `Padel Holidays balance ${booking.reference}`,
          email: booking.email,
          successUrl: `${siteUrl(env)}/booked/${booking.reference}?paid=balance`,
          cancelUrl: `${siteUrl(env)}/enquire`,
          bookingId: booking.id,
          kind: "balance",
          reference: booking.reference
        });
        await env.DB.prepare(`UPDATE bookings SET stripe_balance_session_id = ?, balance_status = 'link_sent' WHERE id = ?`)
          .bind(checkout.id, booking.id)
          .run();
        await sendMail(env, balanceDueMail(env, {
          email: booking.email, name: booking.name, reference: booking.reference,
          amountCents: booking.balance_cents, url: checkout.url,
          enquiryId: booking.enquiry_id, bookingId: booking.id
        }));
        sent.push(`${booking.reference}:balance`);
      }
    }
    if (until <= 21 && until >= 0) {
      if (await once(env, booking, "pre_trip", today)) {
        await sendMail(env, preTripMail(env, {
          email: booking.email, name: booking.name, reference: booking.reference,
          destination: booking.destination, enquiryId: booking.enquiry_id, bookingId: booking.id
        }));
        sent.push(`${booking.reference}:pre`);
      }
    }
    if (daysUntil(back, today) >= 2) {
      if (await once(env, booking, "post_trip", today)) {
        await sendMail(env, postTripMail(env, {
          email: booking.email, name: booking.name, reference: booking.reference,
          enquiryId: booking.enquiry_id, bookingId: booking.id
        }));
        sent.push(`${booking.reference}:post`);
      }
    }
  }
  return { today, sent, at: isoNow() };
}

async function once(env: Env, booking: DueBooking, kind: string, today: string) {
  const existing = await env.DB.prepare(`SELECT kind FROM reminder_log WHERE booking_id = ? AND kind = ?`)
    .bind(booking.id, kind)
    .first();
  if (existing) return false;
  await env.DB.prepare(`INSERT INTO reminder_log (booking_id, kind, sent_at) VALUES (?, ?, ?)`).bind(booking.id, kind, today).run();
  return true;
}
