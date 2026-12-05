export const MIN_GROUP = 8;
export const MAX_GROUP = 80;
export const DEPOSIT_PERCENT = 30;
export const BALANCE_DUE_DAYS = 60;

/** Published from-prices. Not a confirmed quote. Per person, minimum 8, flights not included. */
export const COSTA_BLANCA_QUICK_SET_FROM_CENTS = 145_000;
export const COSTA_BLANCA_FULL_MATCH_FROM_CENTS = 195_000;
export const WATAMU_FULL_MATCH_FROM_CENTS = 255_000;

export const DESTINATIONS = ["watamu", "costa-blanca", "mallorca", "italy", "other"] as const;
export const FORMATS = ["quick-set", "full-match", "golden-point"] as const;
export const OCCASIONS = ["friends", "celebration", "stag-hen", "family", "team", "other"] as const;
export const ADD_ONS = ["private-chef", "party-setup", "photographer", "tournament", "excursion"] as const;

export type DestinationId = (typeof DESTINATIONS)[number];
export type FormatId = (typeof FORMATS)[number];
export type AddOnId = (typeof ADD_ONS)[number];

export const DESTINATION_LABEL: Record<DestinationId, string> = {
  watamu: "Watamu, Kenya",
  "costa-blanca": "Costa Blanca, Spain",
  mallorca: "Mallorca",
  italy: "Italy",
  other: "Somewhere else"
};

export const FORMAT_LABEL: Record<FormatId, string> = {
  "quick-set": "Quick Set",
  "full-match": "Full Match",
  "golden-point": "Golden Point"
};

export const ADD_ON_LABEL: Record<AddOnId, string> = {
  "private-chef": "Private chef dinner",
  "party-setup": "Party setup and decorations",
  photographer: "Photographer",
  tournament: "Mini tournament with prizes",
  excursion: "Excursion (safari, boat, or similar)"
};

export function formatAllowsDestination(format: FormatId, destination: DestinationId) {
  if (format === "quick-set" && destination === "watamu") return false;
  return true;
}
