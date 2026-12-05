import { ADD_ON_LABEL, FORMAT_LABEL } from "./catalog";
import { hasBannedSalesWording } from "./copy-guard";
import { costaBlancaFullMatch, costaBlancaQuickSet, destinations, priceQualifier, programmeNotice, proposition, watamuFullMatch } from "../../src/data/offer";

const priceLine = `Costa Blanca Quick Set is ${costaBlancaQuickSet.fromLabel} for ${costaBlancaQuickSet.pricedDays}. The format is ${costaBlancaQuickSet.formatDays}, and Watamu has no Quick Set. Costa Blanca Full Match is ${costaBlancaFullMatch.fromLabel} for ${costaBlancaFullMatch.pricedDays}. Watamu Full Match is ${watamuFullMatch.fromLabel} for ${watamuFullMatch.pricedDays}. Full Match is ${watamuFullMatch.formatDays}. ${priceQualifier}. Groups of 8 or more. Golden Point is quote only.`;

const allowedEuros = new Set(["650", "950", "1350"]);

export const KNOWLEDGE = `
${proposition}
Padel Holidays sells only the padel programme: coaching, court time, hosting, a welcome dinner or social, and padel-side experiences named on the quote.
It does not sell, price, bundle or take payment for accommodation, flights, airport transfers, breakfast or car hire. Guests book the stay direct with the venue.
Minimum 8 people. No fixed public departures.
Seller: Iurza Consulting Limited, company number 14219143. Email hello@padel-holidays.com.
Live places: Watamu, Kenya. Costa Blanca, Spain (Orihuela Costa and Torrevieja, fly into Alicante).
Coming later, not on sale: Mallorca, possibly Italy.
Formats, counted in days of padel: Quick Set is 3–4 days and is not offered in Kenya. Full Match is 6–7 days. Golden Point is quote only.
Published from-prices, ${priceQualifier}, groups of 8 or more: Costa Blanca Quick Set ${costaBlancaQuickSet.fromLabel} for ${costaBlancaQuickSet.pricedDays}. Costa Blanca Full Match ${costaBlancaFullMatch.fromLabel} for ${costaBlancaFullMatch.pricedDays}. Watamu Full Match ${watamuFullMatch.fromLabel} for ${watamuFullMatch.pricedDays}. Do not invent any other euro amount. Do not give a combined total with the stay. Watamu has no Quick Set.
${programmeNotice}
Where to stay: general guidance is on the Where to stay pages. Do not book a room, pass the guest's payment details to a venue, or put a venue booking link in a confirmation.
Before 6 April 2027, do not confirm a booking without a venue booking reference or the guest's written confirmation that they will book the stay direct.
Payment for the programme only, once a quote is accepted: 30% deposit. Balance due 60 days before departure. Inside 60 days the programme price is charged in full. Deposit is non-refundable. Card via Stripe. The owner approves every quote.
Host: Oscar Marhuenda, based near Cox in the Vega Baja, Spain, plus local coaches. Do not name anyone else in a group photo as Oscar.
Reviews: exactly 7 approved reviews, all Watamu, all 5 out of 5. Do not invent another.
Never claim financial protection, ATOL or insolvency cover. ${programmeNotice}
Kenya and Spain entry rules must be checked on official advice. Do not state them as fact.
`.trim();

function mentionedPlace(q: string) {
  return destinations.find((place) => {
    const slug = place.slug.replace(/-/g, " ");
    if (q.includes(slug) || q.includes(place.name.toLowerCase())) return true;
    if (place.slug === "marbella" && (q.includes("malaga") || q.includes("málaga"))) return true;
    if (place.slug === "lake-como" && (q.includes("como") || q.includes("italy"))) return true;
    if (place.slug === "algarve" && q.includes("portugal")) return true;
    return false;
  });
}

export function localAnswer(message: string) {
  const q = message.toLowerCase();
  if (/atol|insolvenc|money protect|financial protection|protected/.test(q)) {
    return `${programmeNotice} We do not offer financial protection.`;
  }
  if (/book (me |us |a )?(a )?(room|hotel|villa|stay|accommodation)|reserve (a )?(room|hotel|villa)/.test(q) || /can you book/.test(q)) {
    return `${programmeNotice} We do not book accommodation. See Where to stay, then book direct with the venue.`;
  }
  if (/where (to|should we|do we|can we) stay|accommodation|hotel|villa|which hotel/.test(q)) {
    return `${programmeNotice} See Where to stay for Watamu and the Costa Blanca. Those pages are general guidance. Book and pay the venue yourself. We do not take that payment.`;
  }
  if (/transfer|breakfast|car hire|flight/.test(q)) {
    return "Airport transfers, breakfast, car hire and flights are not in the programme. Book them direct. Included: coaching, court time, hosting, and a welcome dinner or social.";
  }
  if (/entry|visa|eta|passport rule/.test(q)) {
    return "Entry rules for Kenya and Spain have to be checked on the official advice before anyone travels. I will not guess them.";
  }
  const place = mentionedPlace(q);
  if (place && place.status === "coming-soon") {
    return `${place.name} is coming soon. Tell us your email, group size and dates and we will register your interest. We will not quote it yet. Price on request. ${programmeNotice}`;
  }
  if (place && place.status === "on-request") {
    return `${place.name} is bookable on request. Price on request. Tell us your dates and group size and we quote the padel. We do not publish a number for it yet. ${programmeNotice}`;
  }
  if (/golden point|premium/.test(q)) {
    return `Golden Point is quote only. There is no published from-price. ${programmeNotice}`;
  }
  if (/price|cost|how much|€|eur/.test(q)) {
    if (/watamu|kenya/.test(q)) {
      return `Watamu Full Match is ${watamuFullMatch.fromLabel} for ${watamuFullMatch.pricedDays} of padel. The format is ${watamuFullMatch.formatDays}. ${priceQualifier}. Watamu has no Quick Set. ${programmeNotice}`;
    }
    if (/costa blanca|spain|orihuela|torrevieja|alicante/.test(q)) {
      return `Costa Blanca Quick Set is ${costaBlancaQuickSet.fromLabel} for ${costaBlancaQuickSet.pricedDays}. Costa Blanca Full Match is ${costaBlancaFullMatch.fromLabel} for ${costaBlancaFullMatch.pricedDays}. ${priceQualifier}. ${programmeNotice}`;
    }
    return `${priceLine} ${programmeNotice}`;
  }
  if (/quick set/.test(q)) {
    return `Quick Set is ${costaBlancaQuickSet.formatDays} of padel on the Costa Blanca, ${costaBlancaQuickSet.fromLabel} for ${costaBlancaQuickSet.pricedDays}. It is not offered in Watamu. ${programmeNotice}`;
  }
  if (/full match|watamu|kenya|costa blanca|spain/.test(q)) {
    return `Full Match is ${watamuFullMatch.formatDays} of padel. Costa Blanca is ${costaBlancaFullMatch.fromLabel} for ${costaBlancaFullMatch.pricedDays}. Watamu is ${watamuFullMatch.fromLabel} for ${watamuFullMatch.pricedDays}. ${priceQualifier}. ${programmeNotice}`;
  }
  if (/includ/.test(q)) {
    return "Included: coaching, court time, hosting, a welcome dinner or social. Not included, book direct: accommodation, flights, airport transfers, breakfast, car hire.";
  }
  if (/deposit|balance|cancel|refund|pay|stripe/.test(q)) {
    return "To confirm an approved quote: 30% deposit on the programme. The balance is due 60 days before departure. The deposit is non-refundable. Within 60 days the programme price is charged in full. Stripe charges the programme only. Before 6 April 2027 we need a venue booking reference, or your written confirmation that you will book the stay direct.";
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
    return "Live: Watamu and the Costa Blanca. Bookable on request: Mallorca, Marbella and Málaga, and Valencia. Coming soon: the Algarve, Lake Como and Tenerife. The stay is booked direct. See Where to stay.";
  }
  return `I can talk through ${Object.values(FORMAT_LABEL).join(", ")}. ${priceLine} If you want a quote, leave your name, email and WhatsApp. Add-ons we can note: ${Object.values(ADD_ON_LABEL).join(", ")}. ${programmeNotice}`;
}

export function guardReply(text: string) {
  const cleaned = text
    .replace(/[^.?!]*(atol|insolvency|money is protected|financially protected|financial protection is included)[^.?!]*[.?!]?/gi, "")
    .trim();
  let out = cleaned || `${programmeNotice} We do not offer financial protection.`;
  if (hasBannedSalesWording(out, programmeNotice)) {
    out = `${programmeNotice} We do not offer financial protection.`;
  }
  const amounts = out.match(/(?:€|eur)\s*[\d,.]+/gi) ?? [];
  const unexpected = amounts.some((raw) => !allowedEuros.has(raw.replace(/[^\d]/g, "").replace(/^0+/, "")));
  if (unexpected || (/golden point/i.test(out) && amounts.length > 0)) {
    out = `${priceLine} ${programmeNotice}`;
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
      content: `You are the Padel Holidays booking assistant. Use only these facts:\n${KNOWLEDGE}\nIf you do not know, say so. Never invent a price. Never book accommodation.`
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
