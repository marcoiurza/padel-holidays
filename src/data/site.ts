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
    card: "Three or four days of padel, plus a welcome dinner.",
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
    card: "A longer week of padel, with a host and a welcome dinner.",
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
    card: "A private trip, quoted for your group.",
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
    title: "Padel Holidays · Group padel trips in Spain and Kenya",
    description:
      "Private padel trips for groups of 8+. Costa Blanca from €650 per person for 4 days of padel, Watamu, Kenya from €1,350 for 6 days. You book the stay."
  },
  {
    path: "/how-it-works",
    title: "How a group padel trip works · Padel Holidays",
    description:
      "Tell us about the group, get a programme quote, then turn up and play. You book the stay. The host runs the padel."
  },
  {
    path: "/trips",
    title: "Padel trip formats and prices · Padel Holidays",
    description:
      "Quick Set: 3–4 days of padel, from €650 on the Costa Blanca. Full Match: 6–7 days, from €950 or €1,350 in Watamu. Golden Point: quote only. Stay not included."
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
    title: "Padel holiday destinations for groups · Padel Holidays",
    description:
      "Where to go on a group padel trip: Costa Blanca and Watamu are live. Mallorca, Marbella and Valencia on request. The Algarve, Lake Como and Tenerife coming soon."
  },
  {
    path: "/destinations/watamu",
    title: "Padel in Watamu, Kenya: group padel trips · Padel Holidays",
    description:
      "Group padel trips in Watamu on the Kenya coast. Full Match from €1,350 per person for 6 days of padel, groups of 8 or more. Coaching, courts, a host. You book the stay."
  },
  {
    path: "/destinations/costa-blanca",
    title: "Costa Blanca padel holidays for groups · Padel Holidays",
    description:
      "Group padel trips around Orihuela Costa and Torrevieja, fly into Alicante. Quick Set from €650 per person for 4 days, Full Match from €950 for 6 days. You book the stay."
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
    title: "Mallorca padel trips for groups · Padel Holidays",
    description:
      "Group padel trips in Palma, Mallorca, for 8 or more. Coaching, courts and a host, bookable on request. Best April to June and September to October. You book the stay."
  },
  {
    path: "/destinations/mallorca/where-to-stay",
    title: "Where to stay in Mallorca · Padel Holidays",
    description:
      "Area notes for Palma. You book the stay. We do not take payment for accommodation."
  },
  {
    path: "/destinations/marbella",
    title: "Marbella padel trips for groups · Padel Holidays",
    description:
      "Group padel trips in Marbella and Nueva Andalucía for 8 or more. Coaching, courts and a host, bookable on request. Fly into Málaga. You book the stay."
  },
  {
    path: "/destinations/marbella/where-to-stay",
    title: "Where to stay in Marbella · Padel Holidays",
    description:
      "Area notes for Marbella and Málaga. You book the stay. We do not take payment for accommodation."
  },
  {
    path: "/destinations/valencia",
    title: "Valencia padel trips for groups · Padel Holidays",
    description:
      "Group padel trips in Valencia for 8 or more: coaching, courts and a host, bookable on request. Best March to June and September to November. You book the stay."
  },
  {
    path: "/destinations/valencia/where-to-stay",
    title: "Where to stay in Valencia · Padel Holidays",
    description:
      "Area notes for Valencia. You book the stay. We do not take payment for accommodation."
  },
  {
    path: "/destinations/algarve",
    title: "Algarve padel trips for groups (coming soon) · Padel Holidays",
    description:
      "Group padel trips on the Algarve, Portugal, are coming soon. Fly into Faro. Register your interest and we will tell you when they open."
  },
  {
    path: "/destinations/algarve/where-to-stay",
    title: "Where to stay on the Algarve · Padel Holidays",
    description:
      "Area notes for the Algarve. You book the stay. We do not take payment for accommodation."
  },
  {
    path: "/destinations/lake-como",
    title: "Lake Como padel trips (coming soon) · Padel Holidays",
    description:
      "Group padel at Lake Como, with covered courts in Como, is coming soon. Fly into Milan or Lugano. Register your interest and we will tell you when it opens."
  },
  {
    path: "/destinations/lake-como/where-to-stay",
    title: "Where to stay at Lake Como · Padel Holidays",
    description:
      "Area notes for Lake Como. You book the stay. We do not take payment for accommodation."
  },
  {
    path: "/destinations/tenerife",
    title: "Tenerife winter padel trips (coming soon) · Padel Holidays",
    description:
      "Winter group padel in the south of Tenerife is coming soon. Warm from October to April. Register your interest and we will tell you when it opens."
  },
  {
    path: "/destinations/tenerife/where-to-stay",
    title: "Where to stay in Tenerife · Padel Holidays",
    description:
      "Area notes for the south of Tenerife. You book the stay. We do not take payment for accommodation."
  },
  {
    path: "/add-ons",
    title: "Add-ons · Padel Holidays",
    description:
      "Padel-side extras for a group programme. Video analysis, a tournament, a photographer and more. No accommodation, transport or breakfast."
  },
  {
    path: "/groups",
    title: "Group padel trips: birthdays, stags and hens · Padel Holidays",
    description:
      "Padel trips for friends, birthdays, stag and hen dos. Groups of 8 or more, beginners welcome. One quote for the padel; the group books its own stay."
  },
  {
    path: "/teams",
    title: "Corporate padel retreats and team offsites · Padel Holidays",
    description:
      "Company padel offsites for teams of 8 or more: coaching, courts, a host and a welcome dinner on one quote. The company books the hotel and flights."
  },
  {
    path: "/about",
    title: "About Padel Holidays and coach Oscar Marhuenda · Padel Holidays",
    description:
      "Sold by Iurza Consulting Limited. Oscar Marhuenda hosts from Cox, Vega Baja, with local coaches."
  },
  {
    path: "/faq",
    title: "Padel holiday FAQ: prices, groups, beginners · Padel Holidays",
    description:
      "Straight answers on group padel trips: what it costs, what is included, group size, beginners, booking and deposits, best time to go, and Kenya entry."
  },
  {
    path: "/enquire",
    title: "Get a group padel trip quote · Padel Holidays",
    description:
      "Ask for a quote for a private group padel trip, 8 people or more. Tell us the place, dates, group size and levels. No payment on this form."
  },
  {
    path: "/reviews",
    title: "Padel Holidays reviews from Watamu trips · Padel Holidays",
    description:
      "Seven approved reviews from Watamu, Kenya trips. Every one is 5 out of 5. Names, dates and words as the guests wrote them."
  },
  {
    path: "/credits",
    title: "Photo credits · Padel Holidays",
    description:
      "Credits for the Watamu December 2025 album, guest review photos and Oscar's portrait."
  },
  {
    path: "/guides",
    title: "Padel trip guides for groups · Padel Holidays",
    description:
      "Guides for organising a group padel trip: planning, costs, stag and hen dos, birthdays, company offsites and the best padel destinations for 2027."
  },
  {
    path: "/guides/plan-a-group-padel-trip",
    title: "How to plan a group padel trip (2027) · Padel Holidays",
    description:
      "A step-by-step plan for organising a padel trip for 8 or more friends: dates, courts, levels, budget, who books what, and how to collect the money."
  },
  {
    path: "/guides/padel-stag-and-hen-do",
    title: "Padel stag do and hen do ideas abroad · Padel Holidays",
    description:
      "How to run a padel stag or hen weekend abroad: formats that work for mixed levels, a tournament for the groom or bride, how many courts, and what to book yourselves."
  },
  {
    path: "/guides/padel-birthday-trip",
    title: "Padel birthday trip for a 30th, 40th or 50th · Padel Holidays",
    description:
      "How to plan a padel trip for a big birthday: picking the place, mixing players and non-players, a celebration on court, and keeping the organiser sane."
  },
  {
    path: "/guides/corporate-padel-retreat",
    title: "Corporate padel retreat and team offsite · Padel Holidays",
    description:
      "How a company padel offsite works: why padel suits mixed teams, a day plan, group sizes, what the company books and what we run, and how quotes and payment work."
  },
  {
    path: "/guides/best-padel-destinations-for-groups-2027",
    title: "Best padel destinations for groups in 2027 · Padel Holidays",
    description:
      "Where to take a group padel trip in 2027: Costa Blanca, Mallorca, Marbella, Valencia, the Algarve, Tenerife, Lake Como and Watamu, with airports, best months and status."
  },
  {
    path: "/guides/padel-holiday-cost",
    title: "How much does a padel holiday cost? (2027) · Padel Holidays",
    description:
      "What a group padel trip costs, what is in the price and what is not, and how to budget for the stay and flights on top. With our published from-prices."
  },
  {
    path: "/legal/terms",
    title: "Terms of use · Padel Holidays",
    description:
      "Terms of use for padel-holidays.com, run by Iurza Consulting Limited."
  },
  {
    path: "/legal/privacy",
    title: "Privacy notice · Padel Holidays",
    description:
      "What Padel Holidays collects when you enquire, chat or book, why, who processes it, and your rights."
  },
  {
    path: "/legal/cookies",
    title: "Cookie notice · Padel Holidays",
    description:
      "Padel Holidays sets no analytics or advertising cookies. What runs on the site and why."
  },
  {
    path: "/legal/booking-conditions",
    title: "Booking conditions · Padel Holidays",
    description:
      "Booking conditions. The booking is a padel programme only. The stay is a separate contract with the venue. Deposit 30 percent. Balance 60 days before departure."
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
