import { addOnCatalog, destinations, legacyAddOnIds } from "../../src/data/offer";

export const MIN_GROUP = 8;
export const MAX_GROUP = 80;
export const DEPOSIT_PERCENT = 30;
export const BALANCE_DUE_DAYS = 60;

const placeIds = destinations.map((place) => place.slug);
export const DESTINATIONS = [...placeIds, "italy", "other"] as ["watamu", ...string[]];
export const FORMATS = ["quick-set", "full-match", "golden-point"] as const;
export const OCCASIONS = ["friends", "celebration", "stag-hen", "family", "team", "other"] as const;
export const ADD_ONS = addOnCatalog.map((item) => item.id);

export type DestinationId = (typeof destinations)[number]["slug"] | "italy" | "other";
export type FormatId = (typeof FORMATS)[number];
export type AddOnId = (typeof addOnCatalog)[number]["id"];

export const DESTINATION_LABEL: Record<string, string> = {
  ...Object.fromEntries(destinations.map((place) => [place.slug, `${place.name}, ${place.country}`])),
  italy: "Italy",
  other: "Somewhere else"
};

export const FORMAT_LABEL: Record<FormatId, string> = {
  "quick-set": "Quick Set",
  "full-match": "Full Match",
  "golden-point": "Golden Point"
};

export const ADD_ON_LABEL: Record<string, string> = {
  ...Object.fromEntries(addOnCatalog.map((item) => [item.id, item.label])),
  "party-setup": "Celebration set-up",
  excursion: "Boat or beach day"
};

export function canonicalAddOn(id: string): AddOnId | null {
  const mapped = legacyAddOnIds[id] ?? id;
  return (ADD_ONS as readonly string[]).includes(mapped) ? (mapped as AddOnId) : null;
}

export function destinationRecord(id: string) {
  return destinations.find((place) => place.slug === id);
}

export function canQuoteDestination(id: string) {
  const place = destinationRecord(id);
  if (!place) return id === "italy" || id === "other";
  return place.status !== "coming-soon";
}

export function formatAllowsDestination(format: FormatId, destination: DestinationId) {
  if (format === "quick-set" && destination === "watamu") return false;
  return true;
}

const staySale = /accommodat|breakfast|airport|\btransfer\b|\bflights?\b|car hire|\bhotel\b|\bvilla\b/i;

export function isStayOrTransportSale(label: string) {
  return staySale.test(label);
}
