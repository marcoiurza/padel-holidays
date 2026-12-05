import { addOns as offerAddOns } from "../../src/data/offer";

export const MIN_GROUP = 8;
export const MAX_GROUP = 80;
export const DEPOSIT_PERCENT = 30;
export const BALANCE_DUE_DAYS = 60;

export const DESTINATIONS = ["watamu", "costa-blanca", "mallorca", "italy", "other"] as const;
export const FORMATS = ["quick-set", "full-match", "golden-point"] as const;
export const OCCASIONS = ["friends", "celebration", "stag-hen", "family", "team", "other"] as const;
export const ADD_ONS = offerAddOns.map((item) => item.id);

export type DestinationId = (typeof DESTINATIONS)[number];
export type FormatId = (typeof FORMATS)[number];
export type AddOnId = (typeof offerAddOns)[number]["id"];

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

export const ADD_ON_LABEL: Record<AddOnId, string> = Object.fromEntries(
  offerAddOns.map((item) => [item.id, item.label])
) as Record<AddOnId, string>;

export function formatAllowsDestination(format: FormatId, destination: DestinationId) {
  if (format === "quick-set" && destination === "watamu") return false;
  return true;
}

const staySale = /accommodat|breakfast|airport|\btransfer\b|\bflights?\b|car hire|\bhotel\b|\bvilla\b/i;

export function isStayOrTransportSale(label: string) {
  return staySale.test(label);
}
