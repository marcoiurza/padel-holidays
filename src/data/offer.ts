/**
 * The only commercial config for the padel-only offer.
 * From-prices are placeholders until Marco sets them. Do not invent a number here.
 */

export const PRICE_STATUS = "placeholder" as const;
export const PRICE_PLACEHOLDER = "TBC";

/** Rendered from-price. Accommodation is never part of this figure. */
export const fromPrice = "from €TBC";
export const priceQualifier = "per person, accommodation not included";

export const programmeNotice =
  "This is a padel programme only. It is not a package holiday. Your accommodation is booked and paid separately with the venue.";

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

export const addOns = [
  { id: "party-setup", label: "Party setup and decorations" },
  { id: "photographer", label: "Photographer" },
  { id: "tournament", label: "Mini tournament with prizes" },
  { id: "excursion", label: "Padel-side excursion or experience" }
] as const;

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
