/** Published from-prices, 5 Dec 2026. Per person, minimum 8, flights excluded. */
import { reviewAverage, reviewCount, reviews } from "./reviews";

export const siteUrl = "https://padel-holidays.com";
export const siteName = "Padel Holidays";
export const slogan = "The group trip, sorted.";
export const promise =
  "Great place to stay. Great padel. Nobody left to sort anything out.";

/** Preview unless a launch build sets PUBLIC_PREVIEW=false. */
export const isPreview = import.meta.env.PUBLIC_PREVIEW !== "false";

/** Worker origin, no trailing slash. Empty uses same-origin /api. */
export const apiBase = (import.meta.env.PUBLIC_API_BASE ?? "").replace(/\/$/, "");
export const turnstileSiteKey = import.meta.env.PUBLIC_TURNSTILE_SITE_KEY ?? "";

export const seller = "Iurza Consulting Limited";
export const sellerAddress = "[Registered office address to confirm]";
export const helloEmail = "hello@padel-holidays.com";
export const whatsappPlaceholder = "[WhatsApp Business number to come]";
export const minGroup = 8;
export const watamuFromPrice = "From EUR 2,550 pp";
export const costaBlancaQuickSetPrice = "From EUR 1,450 pp";
export const costaBlancaFullMatchPrice = "From EUR 1,950 pp";

export const inclusions = [
  "Accommodation",
  "Daily coaching",
  "Court time",
  "Breakfast",
  "Airport transfers",
  "A welcome dinner or social"
];

export const addOns = [
  { id: "private-chef", label: "Private chef dinner" },
  { id: "party-setup", label: "Party setup and decorations" },
  { id: "photographer", label: "Photographer" },
  { id: "tournament", label: "Mini tournament with prizes" },
  { id: "excursion", label: "Excursion (safari, boat trip, or similar)" }
] as const;

export const instagram = "https://www.instagram.com/padel.holidays/";

export const nav = [
  { href: "/trips", label: "Trips" },
  { href: "/destinations", label: "Destinations" },
  { href: "/how-it-works", label: "How it works" },
  { href: "/groups", label: "Groups" },
  { href: "/faq", label: "FAQ" }
] as const;

export type PhotoKey = "group" | "court" | "dinner" | "sunset" | "watamu" | "padel";

export interface Photo {
  src: string;
  srcset: string;
  width: number;
  height: number;
  alt: string;
  credit: string;
  position?: string;
  /** True when the file is not from a Padel Holidays trip. Costa Blanca still uses one. */
  standIn?: boolean;
}

export const photos: Record<PhotoKey, Photo> = {
  group: {
    src: "/images/real/group-lunch.webp",
    srcset: "/images/real/group-lunch.webp 800w",
    width: 800,
    height: 544,
    alt: "Guests at a long lunch on a Watamu trip, ocean behind them, under a thatched roof. From John Cumming's review, January 2026.",
    credit: "Guest photo · John Cumming, Watamu trip, January 2026",
    position: "center 40%"
  },
  court: {
    src: "/images/court-1439.webp",
    srcset: "/images/court-800.webp 800w, /images/court-1439.webp 1439w",
    width: 1439,
    height: 1039,
    alt: "Stand-in photo of an outdoor padel court with a blue surface and glass walls. Not the Costa Blanca club. Spain photos are not in yet.",
    credit: "Stand-in · OCHAPPS, CC BY-SA 4.0 · Costa Blanca TODO",
    position: "center 62%",
    standIn: true
  },
  dinner: {
    src: "/images/real/group-table.webp",
    srcset: "/images/real/group-table.webp 800w",
    width: 800,
    height: 1066,
    alt: "Guests around a lunch table on a Watamu trip, ocean behind them. From John Cumming's review, January 2026. Nobody in this photo is labelled as Oscar.",
    credit: "Guest photo · John Cumming, Watamu trip, January 2026",
    position: "center 30%"
  },
  sunset: {
    src: "/images/real/sunset.webp",
    srcset: "/images/real/sunset.webp 800w",
    width: 800,
    height: 602,
    alt: "Sunset over open country on a Watamu trip, one tree in the foreground. From John Cumming's review, January 2026.",
    credit: "Guest photo · John Cumming, Watamu trip, January 2026",
    position: "center 45%"
  },
  watamu: {
    src: "/images/real/watamu-bay.webp",
    srcset: "/images/real/watamu-bay.webp 800w",
    width: 800,
    height: 600,
    alt: "A white-sand bay and green water on a Watamu trip, seen from a terrace. From Chris Elliott's review, December 2025.",
    credit: "Guest photo · Chris Elliott, Watamu trip, December 2025",
    position: "center 60%"
  },
  padel: {
    src: "/images/real/night-court.webp",
    srcset: "/images/real/night-court.webp 800w",
    width: 800,
    height: 602,
    alt: "Four people playing padel at night on a blue court, on a Watamu trip. From John Cumming's review, January 2026.",
    credit: "Guest photo · John Cumming, Watamu trip, January 2026",
    position: "center 50%"
  }
};

export const oscarPortrait = {
  src: "/images/real/oscar-marhuenda.webp",
  width: 900,
  height: 883,
  alt: "Oscar Marhuenda, host and coach, in a navy polo with his arms crossed. Official Padel Holidays portrait.",
  credit: "Official portrait · same file as the live site, Oscar Marhuenda.jpg"
};

export interface Format {
  slug: string;
  name: string;
  nights: string;
  card: string;
  lede: string;
  photo: PhotoKey | null;
  tone: "sand" | "ink" | "photo";
  fits: string;
  included: string[];
  excluded: string[];
  shape: { t: string; d: string }[];
}

export const formats: Format[] = [
  {
    slug: "quick-set",
    name: "Quick Set",
    nights: "4 nights",
    card: "Four nights of padel, sun and a long lunch.",
    lede: "You arrive, you play, you eat together once, you go home before anyone has to become the travel agent.",
    photo: "court",
    tone: "sand",
    fits: "Costa Blanca, and later European spots such as Mallorca. Not Watamu.",
    included: inclusions,
    excluded: [
      "Flights",
      "Watamu. Quick Set does not run in Kenya",
      "Chef dinners, decorations, a photographer, a tournament, excursions. Those are add-ons, priced on the quote"
    ],
    shape: [
      { t: "Day 1", d: "Land, drop bags, hit once if the light is still good. Dinner is your own unless the quote says otherwise." },
      { t: "Day 2", d: "Play in the morning. Lunch is long. Another hit if people want it. Nobody is running a spreadsheet." },
      { t: "Last day", d: "One more session, then the airport. The host has the timings." }
    ]
  },
  {
    slug: "full-match",
    name: "Full Match",
    nights: "7 nights",
    card: "A week. Coaching every day, court time, and a welcome dinner.",
    lede: "Seven nights. Watamu is from EUR 2,550 per person. Costa Blanca is from EUR 1,950 per person.",
    photo: "dinner",
    tone: "ink",
    fits: "Watamu, or Costa Blanca. One place per quote.",
    included: inclusions,
    excluded: [
      "Flights",
      "Add-ons, priced only when they are written on the quote"
    ],
    shape: [
      { t: "Morning", d: "Courts booked. Coffee already there. Play before the day gets away from you." },
      { t: "Middle", d: "Time off. Beach, town, or nothing. The host is not filling every hour." },
      { t: "Evening", d: "Some nights you eat together. The quote says which nights, and what is paid." }
    ]
  },
  {
    slug: "golden-point",
    name: "Golden Point",
    nights: "Private premium",
    card: "The private one. No price on the site. Quote only.",
    lede: "A private premium trip for a group that wants more than the from-price week. There is no number on this page.",
    photo: "sunset",
    tone: "photo",
    fits: "Watamu or Costa Blanca. The quote says which, and what is in it.",
    included: [
      "Whatever the approved quote lists. Nothing on this page is a price",
      "Still a private group, minimum 8",
      "Oscar or a local coach, named on the quote"
    ],
    excluded: [
      "A published from-price. There isn't one",
      "Flights",
      "Anything you did not accept in writing"
    ],
    shape: [
      { t: "Arrival", d: "The host meets you. Rooms are already decided. You are not doing the rooming list in the car." },
      { t: "The days", d: "Play, eat, swim, repeat. One day is for the trip inland. Which day depends on the group and the operator." },
      { t: "The last morning", d: "A slow one. Then the airport, with the timings already sent." }
    ]
  }
];

export const tiers = [
  {
    name: "Essential",
    line: "A comfortable stay. People share rooms. Same courts, same host."
  },
  {
    name: "Classic",
    line: "A better room plan, agreed before anyone pays. Same padel."
  },
  {
    name: "Signature",
    line: "The best stay we use in that place. Singles where we can. Same padel."
  }
] as const;

export const routes: { path: string; title: string; description: string }[] = [
  {
    path: "/",
    title: "Padel Holidays · The group trip, sorted.",
    description:
      "Private group padel trips to Watamu and the Costa Blanca. Minimum 8. Watamu Full Match from EUR 2,550 pp, flights not included."
  },
  {
    path: "/how-it-works",
    title: "How it works · Padel Holidays",
    description:
      "Tell us about the group, get one price per person in writing, then turn up and play. The host handles courts, rooms and dinners."
  },
  {
    path: "/trips",
    title: "Trip formats · Padel Holidays",
    description:
      "Quick Set from EUR 1,450 pp, Full Match from EUR 1,950 pp on the Costa Blanca and EUR 2,550 pp in Watamu. Golden Point is quote only."
  },
  {
    path: "/trips/quick-set",
    title: "Quick Set · 4 nights · Padel Holidays",
    description:
      "4 nights on the Costa Blanca, from EUR 1,450 pp. Not offered in Kenya. Flights not included. Minimum 8."
  },
  {
    path: "/trips/full-match",
    title: "Full Match · 7 nights · Padel Holidays",
    description:
      "Seven nights. Watamu from EUR 2,550 pp. Costa Blanca from EUR 1,950 pp. Flights not included. Private groups of 8 or more."
  },
  {
    path: "/trips/golden-point",
    title: "Golden Point · quote only · Padel Holidays",
    description:
      "Private premium group trip. No price on the site. The owner approves a quote before any payment link."
  },
  {
    path: "/destinations",
    title: "Destinations · Padel Holidays",
    description:
      "Live: Watamu, Kenya and Costa Blanca, Spain. Later: Mallorca and possibly Italy."
  },
  {
    path: "/destinations/watamu",
    title: "Watamu, Kenya · Padel Holidays",
    description:
      "7-night Full Match from EUR 2,550 pp. Flights not included. Quick Set is not offered. Golden Point is quote only. Entry rules marked verify."
  },
  {
    path: "/destinations/costa-blanca",
    title: "Costa Blanca, Spain · Padel Holidays",
    description:
      "Orihuela Costa and Torrevieja. Fly into Alicante. Quick Set from EUR 1,450 pp for 4 nights. Full Match from EUR 1,950 pp. Flights not included."
  },
  {
    path: "/destinations/coming-soon",
    title: "More places · Padel Holidays",
    description:
      "Mallorca and other European spots are later. Italy is possible. None of them have a date or a price yet."
  },
  {
    path: "/groups",
    title: "Groups and celebrations · Padel Holidays",
    description:
      "Birthdays, stags, hens, friends. Beginners included. One link to forward to the group chat, then one price per person."
  },
  {
    path: "/teams",
    title: "Teams and offsites · Padel Holidays",
    description:
      "A company padel offsite with one price, one host and one decision. Mixed abilities. No payment on this preview."
  },
  {
    path: "/about",
    title: "About and hosts · Padel Holidays",
    description:
      "Sold by Iurza Consulting Limited. Oscar Marhuenda hosts from Cox, Vega Baja, with local coaches."
  },
  {
    path: "/faq",
    title: "FAQ · Padel Holidays",
    description:
      "Prices, flights, beginners, group size, hosts and booking. This preview takes no payment and states no financial protection."
  },
  {
    path: "/enquire",
    title: "Get a group quote · Padel Holidays",
    description:
      "Private group quote request. Minimum 8. Destination, format, dates, add-ons and WhatsApp. No payment on this form."
  },
  {
    path: "/reviews",
    title: "Reviews · Padel Holidays",
    description:
      "Seven approved reviews from Watamu, Kenya trips. Every one is 5 out of 5. Names, dates and words as the guests wrote them."
  },
  {
    path: "/credits",
    title: "Photo credits · Padel Holidays",
    description:
      "Guest photos from Watamu trips, Oscar Marhuenda's portrait, and the Costa Blanca stand-in still waiting to be swapped."
  },
  {
    path: "/legal/terms",
    title: "Terms of use (draft) · Padel Holidays",
    description:
      "Draft terms for the Padel Holidays website. Not in force. Not legal advice. A lawyer has not signed this."
  },
  {
    path: "/legal/privacy",
    title: "Privacy notice (draft) · Padel Holidays",
    description:
      "Draft privacy notice. This preview stores no enquiries. The notice says what a future form would collect."
  },
  {
    path: "/legal/cookies",
    title: "Cookie notice (draft) · Padel Holidays",
    description:
      "Draft cookie notice. This preview sets no analytics cookies and loads no third-party trackers."
  },
  {
    path: "/legal/booking-conditions",
    title: "Booking conditions (draft) · Padel Holidays",
    description:
      "Draft booking conditions pending a lawyer. Deposit 30 percent. Balance 60 days before departure. No financial protection is offered."
  }
];

export function metaFor(path: string) {
  const found = routes.find((route) => route.path === path);
  if (!found) throw new Error(`Missing meta for ${path}`);
  return found;
}

export function canonical(path: string) {
  return path === "/" ? `${siteUrl}/` : `${siteUrl}${path}`;
}

export function travelAgencyJsonLd() {
  return JSON.stringify({
    "@context": "https://schema.org",
    "@type": "TravelAgency",
    name: siteName,
    alternateName: "padel-holidays.com",
    url: siteUrl,
    slogan,
    description: promise,
    image: `${siteUrl}/og.png`,
    logo: `${siteUrl}/icon-512.png`,
    areaServed: ["Kenya", "Spain"],
    email: "hello@padel-holidays.com",
    sameAs: [instagram],
    aggregateRating: {
      "@type": "AggregateRating",
      ratingValue: reviewAverage,
      bestRating: 5,
      worstRating: 1,
      ratingCount: reviewCount,
      reviewCount
    },
    review: reviews.map((review) => ({
      "@type": "Review",
      author: { "@type": "Person", name: review.name },
      datePublished: review.datePublished,
      name: review.title ?? undefined,
      reviewBody: review.content.trim(),
      reviewRating: {
        "@type": "Rating",
        ratingValue: review.rating,
        bestRating: 5,
        worstRating: 1
      }
    })),
    makesOffer: [
      {
        "@type": "Offer",
        name: "Costa Blanca Quick Set",
        price: "1450",
        priceCurrency: "EUR",
        description: "4 nights, from price per person, minimum 8, flights not included. Not offered in Kenya."
      },
      {
        "@type": "Offer",
        name: "Costa Blanca Full Match",
        price: "1950",
        priceCurrency: "EUR",
        description: "7 nights, from price per person, minimum 8, flights not included."
      },
      {
        "@type": "Offer",
        name: "Watamu Full Match",
        price: "2550",
        priceCurrency: "EUR",
        description: "7 nights, from price per person, minimum 8, flights not included."
      }
    ]
  }).replace(/</g, "\\u003c");
}
