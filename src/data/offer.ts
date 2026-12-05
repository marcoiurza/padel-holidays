/**
 * The only commercial config for the padel-only offer.
 * From-prices approved by Marco on 5 Dec 2026. Per person, groups of 8 or more.
 * Accommodation is never part of these figures.
 */

export const PRICE_STATUS = "published" as const;
export const priceQualifier = "per person, accommodation not included";

export const costaBlancaQuickSet = {
  destination: "Costa Blanca",
  format: "Quick Set",
  euros: 650,
  cents: 65_000,
  pricedDays: "4 days of padel",
  formatDays: "3–4 days",
  fromLabel: "from €650"
} as const;

export const costaBlancaFullMatch = {
  destination: "Costa Blanca",
  format: "Full Match",
  euros: 950,
  cents: 95_000,
  pricedDays: "6 days",
  formatDays: "6–7 days",
  fromLabel: "from €950"
} as const;

export const watamuFullMatch = {
  destination: "Watamu",
  format: "Full Match",
  euros: 1350,
  cents: 135_000,
  pricedDays: "6 days",
  formatDays: "6–7 days",
  fromLabel: "from €1,350"
} as const;

/** Days stored when a quote does not name a length. Matches the priced Full Match length. */
export const quoteDefaultDays = 6;

export const programmeNotice =
  "We sell padel programmes only (coaching, court time, hosting and a welcome dinner). Accommodation, flights, transfers and breakfast are not included: you book them direct with the providers you choose.";

export const seller = "Iurza Consulting Limited";
export const companyNumber = "14219143";
export const sellerAddress = "205 Burhill House, Greyhound Parade, London, England, SW17 0RD";

/** UK linked-travel-arrangement abolition. The stay gate applies before this date. */
export const LTA_ABOLITION_DATE = "2027-04-06";

export function stayGateRequired(today: string) {
  return today < LTA_ABOLITION_DATE;
}

export const proposition = "Private group padel trips. We run the padel. You pick where to stay.";

export const included = [
  "Coaching",
  "Court time",
  "Hosting",
  "A welcome dinner or social",
  "Social events named on the quote"
] as const;

export const notIncludedBookDirect = [
  "Accommodation",
  "Flights",
  "Airport transfers",
  "Breakfast",
  "Car hire"
] as const;

export type DestinationStatus = "live" | "on-request" | "coming-soon" | "hidden";

export interface Destination {
  slug: string;
  name: string;
  country: string;
  status: DestinationStatus;
  /** Quick Set is Europe only. Null for Kenya. */
  quickSet: { euros: number; fromLabel: string } | null;
  fullMatch: { euros: number; fromLabel: string };
  /** Hide the number on the site until Marco approves it for this place. */
  showPrice: boolean;
  /** True once Oscar has confirmed the rate inputs for this place. */
  oscarConfirmed: boolean;
  airport: string;
  bestMonths: string;
}

export const destinations: Destination[] = [
  {
    slug: "watamu",
    name: "Watamu",
    country: "Kenya",
    status: "live",
    quickSet: null,
    fullMatch: { euros: watamuFullMatch.euros, fromLabel: watamuFullMatch.fromLabel },
    showPrice: true,
    oscarConfirmed: false,
    airport: "Mombasa (MBA)",
    bestMonths: ""
  },
  {
    slug: "costa-blanca",
    name: "Costa Blanca",
    country: "Spain",
    status: "live",
    quickSet: { euros: costaBlancaQuickSet.euros, fromLabel: costaBlancaQuickSet.fromLabel },
    fullMatch: { euros: costaBlancaFullMatch.euros, fromLabel: costaBlancaFullMatch.fromLabel },
    showPrice: true,
    oscarConfirmed: false,
    airport: "Alicante (ALC)",
    bestMonths: ""
  },
  {
    slug: "mallorca",
    name: "Mallorca",
    country: "Spain",
    status: "on-request",
    quickSet: { euros: 850, fromLabel: "from €850" },
    fullMatch: { euros: 1150, fromLabel: "from €1,150" },
    showPrice: false,
    oscarConfirmed: false,
    airport: "Palma de Mallorca (PMI)",
    bestMonths: "April to June, September to October"
  },
  {
    slug: "marbella",
    name: "Marbella and Málaga",
    country: "Spain",
    status: "on-request",
    quickSet: { euros: 900, fromLabel: "from €900" },
    fullMatch: { euros: 1300, fromLabel: "from €1,300" },
    showPrice: false,
    oscarConfirmed: false,
    airport: "Málaga (AGP)",
    bestMonths: "March to June, September to November"
  },
  {
    slug: "valencia",
    name: "Valencia",
    country: "Spain",
    status: "on-request",
    quickSet: { euros: 750, fromLabel: "from €750" },
    fullMatch: { euros: 1050, fromLabel: "from €1,050" },
    showPrice: false,
    oscarConfirmed: false,
    airport: "Valencia (VLC)",
    bestMonths: "March to June, September to November"
  },
  {
    slug: "algarve",
    name: "The Algarve",
    country: "Portugal",
    status: "coming-soon",
    quickSet: { euros: 850, fromLabel: "from €850" },
    fullMatch: { euros: 1200, fromLabel: "from €1,200" },
    showPrice: false,
    oscarConfirmed: false,
    airport: "Faro (FAO)",
    bestMonths: "March to June, September to November"
  },
  {
    slug: "lake-como",
    name: "Lake Como",
    country: "Italy",
    status: "coming-soon",
    quickSet: { euros: 900, fromLabel: "from €900" },
    fullMatch: { euros: 1300, fromLabel: "from €1,300" },
    showPrice: false,
    oscarConfirmed: false,
    airport: "Milan Malpensa (MXP), Linate (LIN), Bergamo (BGY) or Lugano (LUG)",
    bestMonths: "May, June and September. The covered courts work all year."
  },
  {
    slug: "tenerife",
    name: "Tenerife",
    country: "Spain",
    status: "coming-soon",
    quickSet: { euros: 800, fromLabel: "from €800" },
    fullMatch: { euros: 1150, fromLabel: "from €1,150" },
    showPrice: false,
    oscarConfirmed: false,
    airport: "Tenerife South (TFS)",
    bestMonths: "October to April"
  }
];

export function destinationBySlug(slug: string) {
  return destinations.find((place) => place.slug === slug);
}

export type AddOnStatus = "on-request" | "coming-soon" | "quote-only";

export interface AddOn {
  id: string;
  label: string;
  basis: "per-person" | "per-group";
  fromEuros: number | null;
  status: AddOnStatus;
  needsWith?: string;
  blurb: string;
  priceLine: string;
  badge: string;
}

export const addOnCatalog: AddOn[] = [
  {
    id: "video-analysis",
    label: "Video match analysis",
    basis: "per-person",
    fromEuros: 40,
    status: "on-request",
    blurb: "We film your matches. Every player gets a clip pack and a 20-minute review at the club.",
    priceLine: "From €40 per person.",
    badge: "Bookable on request"
  },
  {
    id: "tournament",
    label: "Mini tournament with trophies and medals",
    basis: "per-person",
    fromEuros: 50,
    status: "on-request",
    blurb: "A proper tournament on your own courts. A trophy for the winners, a medal for everyone.",
    priceLine: "From €50 per person.",
    badge: "Bookable on request"
  },
  {
    id: "local-pro-session",
    label: "Hitting session with a local pro",
    basis: "per-person",
    fromEuros: 35,
    status: "on-request",
    blurb: "Ninety minutes with a local pro. Watch, learn, then play points against them.",
    priceLine: "From €35 per person.",
    badge: "Bookable on request"
  },
  {
    id: "recovery-session",
    label: "Padel recovery session",
    basis: "per-person",
    fromEuros: 15,
    status: "on-request",
    blurb: "Sixty minutes of stretching or yoga after play. Mats and towels supplied.",
    priceLine: "From €15 per person.",
    badge: "Bookable on request"
  },
  {
    id: "team-shirts",
    label: "Custom team shirts",
    basis: "per-person",
    fromEuros: 30,
    status: "on-request",
    blurb: "A shirt per player with your group's name and number. Order three weeks before.",
    priceLine: "From €30 per person.",
    badge: "Bookable on request"
  },
  {
    id: "photographer",
    label: "Photographer",
    basis: "per-person",
    fromEuros: 55,
    status: "on-request",
    blurb: "Three hours of photos across a session and the welcome dinner. An online gallery after.",
    priceLine: "From €55 per person.",
    badge: "Bookable on request"
  },
  {
    id: "highlight-film",
    label: "Highlight film",
    basis: "per-person",
    fromEuros: 35,
    status: "coming-soon",
    needsWith: "photographer",
    blurb: "A 60-second film of your trip. Added to the photographer.",
    priceLine: "From €35 per person with the photographer.",
    badge: "Coming soon"
  },
  {
    id: "extra-dinner",
    label: "Extra social dinner",
    basis: "per-person",
    fromEuros: 60,
    status: "on-request",
    blurb: "A second group dinner. We agree the menu and price with you first.",
    priceLine: "From €60 per person.",
    badge: "Bookable on request"
  },
  {
    id: "celebration",
    label: "Celebration set-up",
    basis: "per-group",
    fromEuros: 160,
    status: "on-request",
    blurb: "Cake, balloons and banners at the club. Perfect for birthdays, stag and hen weekends.",
    priceLine: "From €160 per group of up to 12.",
    badge: "Bookable on request"
  },
  {
    id: "boat-beach-day",
    label: "Boat or beach day",
    basis: "per-person",
    fromEuros: 95,
    status: "coming-soon",
    blurb: "A leisure day out for the group, on a sailing trip or at a beach club. You get yourselves to the start point.",
    priceLine: "From €95 per person on the Costa Blanca.",
    badge: "Coming soon"
  },
  {
    id: "pro-exhibition",
    label: "Pro exhibition",
    basis: "per-group",
    fromEuros: null,
    status: "coming-soon",
    blurb: "A named pro, a clinic and an exhibition match.",
    priceLine: "Quote only.",
    badge: "Coming soon"
  },
  {
    id: "team-building",
    label: "Team-building session",
    basis: "per-group",
    fromEuros: null,
    status: "quote-only",
    blurb: "A branded padel morning for your team. Clinic, tournament and lunch.",
    priceLine: "Quote only.",
    badge: "Quote only"
  }
];

/** Enquiry checkboxes. Coming soon and quote-only extras stay off the form. */
export const addOns = addOnCatalog
  .filter((item) => item.status === "on-request")
  .map((item) => ({ id: item.id, label: item.label }));

/** Older enquiry ids still accepted by the API. */
export const legacyAddOnIds: Record<string, string> = {
  "party-setup": "celebration",
  excursion: "boat-beach-day"
};

export const formatsOffer = {
  "quick-set": { name: "Quick Set", days: "3–4 days", quoteOnly: false },
  "full-match": { name: "Full Match", days: "6–7 days", quoteOnly: false },
  "golden-point": { name: "Golden Point", days: "Quote only", quoteOnly: true }
} as const;

export interface VenueListing {
  id: string;
  /** TODO until a verified venue name is in the repo. */
  name: string;
  /** Null until a verified venue URL is in the repo. Do not invent one. */
  url: string | null;
  note: string;
}

/** No verified venue URLs are in the repo. These entries are placeholders, not recommendations. */
export const venues: Record<"watamu" | "costa-blanca", VenueListing[]> = {
  watamu: [
    {
      id: "watamu-todo",
      name: "TODO",
      url: null,
      note: "No verified Watamu venue URL is in the repo. Do not invent a hotel, villa or link."
    }
  ],
  "costa-blanca": [
    {
      id: "costa-blanca-todo",
      name: "TODO",
      url: null,
      note: "No verified Costa Blanca venue URL is in the repo. Do not invent a hotel, villa or link."
    }
  ]
};

export const accommodationChoices = [
  { id: "booked", label: "Booked. I have a venue booking reference, or I will add it on the quote." },
  { id: "book-direct", label: "Not booked yet. I will book accommodation direct with the venue." },
  { id: "not-yet", label: "Not yet. I have not booked accommodation." }
] as const;
