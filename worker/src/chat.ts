import {
  ADD_ON_LABEL,
  COSTA_BLANCA_FULL_MATCH_FROM_CENTS,
  COSTA_BLANCA_QUICK_SET_FROM_CENTS,
  DESTINATION_LABEL,
  FORMAT_LABEL,
  WATAMU_FULL_MATCH_FROM_CENTS
} from "./catalog";
import { euros } from "./util";

export const KNOWLEDGE = `
Padel Holidays sells private group padel trips. Minimum 8 people. No fixed public departures.
Seller: Iurza Consulting Limited. Email hello@padel-holidays.com. WhatsApp number is not published yet.
Live places: Watamu, Kenya. Costa Blanca, Spain (Orihuela Costa and Torrevieja, fly into Alicante).
Coming later, not on sale as dated trips: Mallorca, other European spots, possibly Italy.
Formats: Quick Set is 4 nights on the Costa Blanca and future European spots, not Kenya, from EUR 1,450 per person.
Full Match is 7 nights. Costa Blanca Full Match is from EUR 1,950 per person. Watamu Full Match is from EUR 2,550 per person. Flights are not included.
Mallorca and Italy have no published price.
Golden Point is a private premium trip. No price is published. Quote only.
Included in a from-price: accommodation, daily coaching, court time, breakfast, airport transfers, a welcome dinner or social.
Not included: flights. Add-ons priced only on a quote: private chef dinner, party setup and decorations, photographer, mini tournament with prizes, excursions such as safari or boat trips in Kenya.
Payment, once a quote is accepted: 30% deposit to confirm. Balance due 60 days before departure. If the departure is already inside 60 days, the full amount is charged. Deposit is non-refundable. Within 60 days of departure the trip price is charged in full. Card via Stripe. The owner approves every quote before any payment link exists.
Host: Oscar Marhuenda, based near Cox in the Vega Baja, Spain, plus local coaches. His official portrait is on the about page. Do not name anyone else in a group photo as Oscar.
Reviews: exactly 7 approved reviews, all Watamu, Kenya trips, all 5 out of 5. Do not invent an eighth, a different star rating, or a paraphrase presented as a quote.
The assistant must not invent a final price, a Golden Point price, a Mallorca or Italy price, or any financial protection, ATOL, or insolvency cover. The only published from-prices are EUR 1,450, EUR 1,950 and EUR 2,550.
Kenya and Spain entry rules must be marked as needing a fresh check. Do not state them as fact.
`.trim();

export function localAnswer(message: string) {
  const q = message.toLowerCase();
  if (/atol|insolvenc|money protect|financial protection|protected/.test(q)) {
    return "We do not offer financial protection, and this chat will not say that we do. The booking conditions are still a draft for a lawyer.";
  }
  if (/entry|visa|eta|passport rule/.test(q)) {
    return "Entry rules for Kenya and Spain have to be checked on the official advice before anyone travels. I will not guess them.";
  }
  if (/golden point|premium/.test(q)) {
    return "Golden Point is the private premium trip. There is no price on the site. It is quote only, after the owner approves it.";
  }
  if (/mallorca|italy/.test(q) && /price|cost|how much|€|eur/.test(q)) {
    return "Mallorca and Italy have no published price. They are not on sale yet.";
  }
  if (/costa blanca|spain|orihuela|torrevieja|alicante/.test(q) && /price|cost|how much|€|eur/.test(q)) {
    return `Costa Blanca Quick Set, 4 nights, is from ${euros(COSTA_BLANCA_QUICK_SET_FROM_CENTS)} per person. Costa Blanca Full Match, 7 nights, is from ${euros(COSTA_BLANCA_FULL_MATCH_FROM_CENTS)} per person. Flights are not included. That is a from-price, not your quote. Golden Point is quote only. Quick Set is not offered in Kenya.`;
  }
  if (/price|cost|how much|€|eur|2550|2,550|1450|1,450|1950|1,950/.test(q)) {
    return `Watamu Full Match, 7 nights, is from ${euros(WATAMU_FULL_MATCH_FROM_CENTS)} per person. Costa Blanca Full Match is from ${euros(COSTA_BLANCA_FULL_MATCH_FROM_CENTS)}. Costa Blanca Quick Set, 4 nights, is from ${euros(COSTA_BLANCA_QUICK_SET_FROM_CENTS)}. Flights are not included. Those are from-prices, not your quote. Golden Point has no published price.`;
  }
  if (/quick set/.test(q)) {
    return `Quick Set is 4 nights on the Costa Blanca, from ${euros(COSTA_BLANCA_QUICK_SET_FROM_CENTS)} per person. It is not offered in Kenya. Flights are not included.`;
  }
  if (/full match|watamu|kenya/.test(q)) {
    return `Full Match is 7 nights. Watamu is from ${euros(WATAMU_FULL_MATCH_FROM_CENTS)} per person. Costa Blanca is from ${euros(COSTA_BLANCA_FULL_MATCH_FROM_CENTS)} per person. Flights are not included. Included: accommodation, daily coaching, court time, breakfast, airport transfers, and a welcome dinner or social.`;
  }
  if (/includ|transfer|breakfast|coach/.test(q)) {
    return "A from-price includes accommodation, daily coaching, court time, breakfast, airport transfers, and a welcome dinner or social. Flights are separate. Chef dinners, decorations, a photographer, a mini tournament, and excursions are add-ons priced on the quote.";
  }
  if (/deposit|balance|cancel|refund|pay|stripe/.test(q)) {
    return "Private groups only, minimum 8. To confirm a quote the owner has approved: 30% deposit. The balance is due 60 days before departure. The deposit is non-refundable. Within 60 days of departure the trip price is charged in full. Card payment is Stripe. No payment link exists until you accept an approved quote.";
  }
  if (/oscar|host|coach|cox/.test(q)) {
    return "Oscar Marhuenda hosts and coaches. He is based near Cox, in the Vega Baja, Spain. Local coaches work with him. His official portrait is on the about page. Group photos are not labelled as him.";
  }
  if (/review|rating|stars|testimonial/.test(q)) {
    return "There are 7 approved reviews, all from Watamu trips, and every one is 5 out of 5. They are on the reviews page in the guests' own words. I will not add another, or rewrite one.";
  }
  if (/group|minimum|how many|private/.test(q)) {
    return "Trips are private groups only. The minimum is 8 people. There are no fixed public departures to fill.";
  }
  if (/where|destination|mallorca|italy/.test(q)) {
    return `Live: ${DESTINATION_LABEL.watamu}, and ${DESTINATION_LABEL["costa-blanca"]} (Orihuela Costa and Torrevieja, fly into Alicante). Later: Mallorca and other European spots, possibly Italy. Those later places are not on sale yet.`;
  }
  return `I can talk through the formats (${Object.values(FORMAT_LABEL).join(", ")}), the two live places, the Watamu from-price, and how a quote becomes a booking. If you want a quote, leave your name, email and WhatsApp and I'll pass it to the booking flow. Add-ons we can note: ${Object.values(ADD_ON_LABEL).join(", ")}.`;
}

export function guardReply(text: string) {
  const cleaned = text
    .replace(/[^.?!]*(atol|insolvency|money is protected|financially protected|financial protection is included)[^.?!]*[.?!]?/gi, "")
    .trim();
  let out = cleaned || "I can't say that. We do not offer financial protection.";
  if (/golden point/i.test(out) && /(?:eur|€)\s*[\d,]+/i.test(out)) {
    out = "Golden Point is quote only. There is no published price.";
  }
  if (/(mallorca|italy)/i.test(out) && /(?:eur|€)\s*[\d,]+/i.test(out)) {
    out = "Mallorca and Italy have no published price.";
  }
  const amounts = out.match(/(?:eur|€)\s*[\d,.]+/gi) ?? [];
  const allowed = /^(?:eur|€)\s*(?:1[,.]?450|1[,.]?950|2[,.]?550)\b/i;
  if (amounts.some((amount) => !allowed.test(amount.trim()))) {
    out = "The published from-prices are Costa Blanca Quick Set EUR 1,450 pp for 4 nights, Costa Blanca Full Match EUR 1,950 pp, and Watamu Full Match EUR 2,550 pp. Flights are not included. Golden Point is quote only.";
  }
  return out;
}

export async function answerWithModel(
  env: { AI?: { run: (model: string, input: { messages: { role: string; content: string }[] }) => Promise<{ response?: string }> }; LLM_API_URL?: string; LLM_API_KEY?: string; AI_MODEL?: string },
  history: { role: string; content: string }[]
) {
  const messages = [
    {
      role: "system",
      content: `You are the Padel Holidays booking assistant on the website. Use only these facts:\n${KNOWLEDGE}\nIf you do not know, say so. Never invent a price.`
    },
    ...history
  ];
  if (env.AI) {
    try {
      const model = env.AI_MODEL || "@cf/meta/llama-3.1-8b-instruct";
      const result = await env.AI.run(model, { messages });
      return guardReply(result.response || localAnswer(history.at(-1)?.content || ""));
    } catch {
      return localAnswer(history.at(-1)?.content || "");
    }
  }
  if (env.LLM_API_URL) {
    const res = await fetch(env.LLM_API_URL, {
      method: "POST",
      headers: {
        "content-type": "application/json",
        ...(env.LLM_API_KEY ? { authorization: `Bearer ${env.LLM_API_KEY}` } : {})
      },
      body: JSON.stringify({ messages })
    });
    if (res.ok) {
      const payload = (await res.json()) as { reply?: string; choices?: { message?: { content?: string } }[] };
      const text = payload.reply || payload.choices?.[0]?.message?.content || "";
      if (text) return guardReply(text);
    }
  }
  return localAnswer(history.at(-1)?.content || "");
}
