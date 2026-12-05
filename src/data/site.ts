/** Padel programme only. Prices live in ./offer.ts. */
import { album } from "./album";
import {
  costaBlancaFullMatch,
  costaBlancaQuickSet,
  included,
  notIncludedBookDirect,
  priceQualifier,
  programmeNotice,
  proposition,
  seller as offerSeller,
  sellerAddress as offerAddress,
  watamuFullMatch
} from "./offer";
import { reviewAverage, reviewCount, reviews } from "./reviews";

export const siteUrl = "https://padel-holidays.com";
export const siteName = "Padel Holidays";
export const slogan = "We run the padel. You pick where to stay.";
export const promise = proposition;

/** Preview unless a launch build sets PUBLIC_PREVIEW=false. */
export const isPreview = import.meta.env.PUBLIC_PREVIEW !== "false";

/** Worker origin, no trailing slash. Empty uses same-origin /api. */
export const apiBase = (import.meta.env.PUBLIC_API_BASE ?? "").replace(/\/$/, "");
export const turnstileSiteKey = import.meta.env.PUBLIC_TURNSTILE_SITE_KEY ?? "";

export const seller = offerSeller;
export const sellerAddress = offerAddress;
export const helloEmail = "hello@padel-holidays.com";
export const whatsappPlaceholder = "[WhatsApp Business number to come]";
export const minGroup = 8;
export const watamuFromPrice = watamuFullMatch.fromLabel;
export const costaBlancaQuickSetPrice = costaBlancaQuickSet.fromLabel;
export const costaBlancaFullMatchPrice = costaBlancaFullMatch.fromLabel;
export const priceNote = priceQualifier;
export { programmeNotice, costaBlancaQuickSet, costaBlancaFullMatch, watamuFullMatch };

export const inclusions = [...included];

export const notIncluded = [...notIncludedBookDirect];

export { addOns } from "./offer";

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

function fromAlbum(id: string, position = "center"): Photo {
  const photo = album(id);
  return {
    src: photo.src1200,
    srcset: photo.srcset,
    width: photo.width,
    height: photo.height,
    alt: photo.alt,
    credit: photo.credit,
    position
  };
}

export const photos: Record<PhotoKey, Photo> = {
  group: fromAlbum("watamu-group-court-night", "center 40%"),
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
  dinner: fromAlbum("watamu-dinner-long-table", "center 35%"),
  sunset: fromAlbum("watamu-safari-sunset-trees", "center 55%"),
  watamu: fromAlbum("watamu-beach-palms", "center 60%"),
  padel: fromAlbum("watamu-on-court-night-rally", "center 45%")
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
  days: string;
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
    days: "3–4 days",
    card: "Three or four days of padel, and one welcome dinner.",
    lede: "A short programme. You book the stay. We run the padel.",
    photo: "court",
    tone: "sand",
    fits: "Costa Blanca, and later European spots such as Mallorca. Not Watamu.",
    included: inclusions,
    excluded: [
      ...notIncluded,
      "Watamu. Quick Set does not run in Kenya",
      "Party setup, a photographer, a tournament, and padel-side experiences are add-ons, priced on the quote"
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
    days: "6–7 days",
    card: "Six or seven days of padel, with a host and a welcome dinner.",
    lede: `Six or seven days of padel. Costa Blanca is ${costaBlancaFullMatch.fromLabel} for ${costaBlancaFullMatch.pricedDays}. Watamu is ${watamuFullMatch.fromLabel} for ${watamuFullMatch.pricedDays}. ${priceQualifier}.`,
    photo: "dinner",
    tone: "ink",
    fits: "Watamu, or Costa Blanca. One place per quote.",
    included: inclusions,
    excluded: [...notIncluded, "Add-ons, priced only when they are written on the quote"],
    shape: [
      { t: "Morning", d: "Courts booked. Coffee already there. Play before the day gets away from you." },
      { t: "Middle", d: "Time off. Beach, town, or nothing. The host is not filling every hour." },
      { t: "Evening", d: "The welcome dinner or social is in the programme. Other meals are yours." }
    ]
  },
  {
    slug: "golden-point",
    name: "Golden Point",
    days: "Quote only",
    card: "The private one. No price on the site. Quote only.",
    lede: "A private programme for a group that wants more than the published formats. There is no number on this page.",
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
      { t: "Arrival", d: "You have booked where you are staying. The host meets you for the padel." },
      { t: "The days", d: "Play, eat, swim, repeat. One day is for the trip inland. Which day depends on the group and the operator." },
      { t: "The last morning", d: "A slow one. Then the airport, with the timings already sent." }
    ]
  }
];

export const tiers = [
  {
    name: "Essential",
    line: "The programme. Coaching, courts, a host. You book the stay."
  },
  {
    name: "Classic",
    line: "The same programme, with the social events the quote names."
  },
  {
    name: "Signature",
    line: "A private programme. Golden Point. Still no accommodation in the price."
  }
] as const;

export const routes: { path: string; title: string; description: string }[] = [
  {
    path: "/",
    title: "Padel Holidays · The group trip, sorted.",
    description:
      "Private group padel programmes. Costa Blanca Quick Set from €650, Full Match from €950. Watamu Full Match from €1,350. Accommodation not included."
  },
  {
    path: "/how-it-works",
    title: "How it works · Padel Holidays",
    description:
      "Tell us about the group, get a programme quote, then turn up and play. You book the stay. The host runs the padel."
  },
  {
    path: "/trips",
    title: "Trip formats · Padel Holidays",
    description:
      "Quick Set is 3–4 days of padel, from €650 on the Costa Blanca for 4 days. Full Match is 6–7 days, from €950 or €1,350 for 6 days. Golden Point is quote only. Accommodation is not included."
  },
  {
    path: "/trips/quick-set",
    title: "Quick Set · 3–4 days · Padel Holidays",
    description:
      "3–4 days of padel on the Costa Blanca, from €650 per person for 4 days. Not offered in Watamu. Accommodation is not included. Minimum 8."
  },
  {
    path: "/trips/full-match",
    title: "Full Match · 6–7 days · Padel Holidays",
    description:
      "6–7 days of padel. Costa Blanca from €950 for 6 days. Watamu from €1,350 for 6 days. Accommodation is not included. Groups of 8 or more."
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
      "Watamu and the Costa Blanca are live. Mallorca, Marbella and Valencia are open on request. The Algarve, Lake Como and Tenerife are on their way."
  },
  {
    path: "/destinations/watamu",
    title: "Watamu, Kenya · Padel Holidays",
    description:
      "Watamu Full Match from €1,350 per person for 6 days of padel. Accommodation not included. Quick Set is not offered. Golden Point is quote only."
  },
  {
    path: "/destinations/costa-blanca",
    title: "Costa Blanca, Spain · Padel Holidays",
    description:
      "Orihuela Costa and Torrevieja. Quick Set from €650 for 4 days of padel. Full Match from €950 for 6 days. Accommodation is not included."
  },
  {
    path: "/destinations/watamu/where-to-stay",
    title: "Where to stay in Watamu · Padel Holidays",
    description:
      "General guidance for booking a stay in Watamu yourself. Padel Holidays does not book or charge for accommodation."
  },
  {
    path: "/destinations/costa-blanca/where-to-stay",
    title: "Where to stay on the Costa Blanca · Padel Holidays",
    description:
      "General guidance for booking a stay on the Costa Blanca yourself. Padel Holidays does not book or charge for accommodation."
  },
  {
    path: "/destinations/coming-soon",
    title: "Coming soon · Padel Holidays",
    description:
      "The Algarve, Lake Como and Tenerife are coming soon. Tell us and we will register your interest. No quote yet."
  },
  {
    path: "/destinations/mallorca",
    title: "Mallorca · Padel Holidays",
    description:
      "Padel in Palma for groups of 8 or more. Bookable on request. Price on request. You book the stay."
  },
  {
    path: "/destinations/mallorca/where-to-stay",
    title: "Where to stay in Mallorca · Padel Holidays",
    description: "Area notes for Palma. You book the stay. We do not take payment for accommodation."
  },
  {
    path: "/destinations/marbella",
    title: "Marbella and Málaga · Padel Holidays",
    description:
      "Padel in Nueva Andalucía for groups of 8 or more. Bookable on request. Price on request. You book the stay."
  },
  {
    path: "/destinations/marbella/where-to-stay",
    title: "Where to stay in Marbella · Padel Holidays",
    description: "Area notes for Marbella and Málaga. You book the stay. We do not take payment for accommodation."
  },
  {
    path: "/destinations/valencia",
    title: "Valencia · Padel Holidays",
    description:
      "Padel in Valencia for groups of 8 or more. Bookable on request. Price on request. You book the stay."
  },
  {
    path: "/destinations/valencia/where-to-stay",
    title: "Where to stay in Valencia · Padel Holidays",
    description: "Area notes for Valencia. You book the stay. We do not take payment for accommodation."
  },
  {
    path: "/destinations/algarve",
    title: "The Algarve · Padel Holidays",
    description: "Padel on the Algarve is coming soon. Register your interest. Price on request."
  },
  {
    path: "/destinations/algarve/where-to-stay",
    title: "Where to stay on the Algarve · Padel Holidays",
    description: "Area notes for the Algarve. You book the stay. We do not take payment for accommodation."
  },
  {
    path: "/destinations/lake-como",
    title: "Lake Como · Padel Holidays",
    description: "Padel at Lake Como is coming soon. Register your interest. Price on request."
  },
  {
    path: "/destinations/lake-como/where-to-stay",
    title: "Where to stay at Lake Como · Padel Holidays",
    description: "Area notes for Lake Como. You book the stay. We do not take payment for accommodation."
  },
  {
    path: "/destinations/tenerife",
    title: "Tenerife · Padel Holidays",
    description: "Winter padel in Tenerife is coming soon. Register your interest. Price on request."
  },
  {
    path: "/destinations/tenerife/where-to-stay",
    title: "Where to stay in Tenerife · Padel Holidays",
    description: "Area notes for the south of Tenerife. You book the stay. We do not take payment for accommodation."
  },
  {
    path: "/add-ons",
    title: "Add-ons · Padel Holidays",
    description:
      "Padel-side extras for a group programme. Video analysis, a tournament, a photographer and more. No accommodation, transport or breakfast."
  },
  {
    path: "/groups",
    title: "Groups and celebrations · Padel Holidays",
    description:
      "Birthdays, stags, hens, friends. Beginners included. One link for the group chat, then a programme quote. The stay is booked direct."
  },
  {
    path: "/teams",
    title: "Teams and offsites · Padel Holidays",
    description:
      "A company padel offsite with one programme quote and one host. The stay is booked direct. No payment on this preview."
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
      "Credits for the Watamu December 2025 album, guest review photos, Oscar's portrait, and the Costa Blanca stand-in."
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
      "Draft booking conditions. The booking is a padel programme only. The stay is a separate contract with the venue. Deposit 30 percent. Balance 60 days before departure."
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
    "@type": "Organization",
    name: siteName,
    alternateName: "padel-holidays.com",
    url: siteUrl,
    slogan,
    description: promise,
    image: `${siteUrl}/og.jpg`,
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
        price: String(costaBlancaQuickSet.euros),
        priceCurrency: "EUR",
        description: "4 days of padel. From-price per person, groups of 8 or more, accommodation not included. The format is 3–4 days. Not offered in Watamu."
      },
      {
        "@type": "Offer",
        name: "Costa Blanca Full Match",
        price: String(costaBlancaFullMatch.euros),
        priceCurrency: "EUR",
        description: "6 days of padel. From-price per person, groups of 8 or more, accommodation not included. The format is 6–7 days."
      },
      {
        "@type": "Offer",
        name: "Watamu Full Match",
        price: String(watamuFullMatch.euros),
        priceCurrency: "EUR",
        description: "6 days of padel. From-price per person, groups of 8 or more, accommodation not included. The format is 6–7 days. Quick Set is not offered in Watamu."
      },
      {
        "@type": "Offer",
        name: "Golden Point",
        description: "Quote only. Accommodation is not included."
      }
    ]
  }).replace(/</g, "\\u003c");
}
