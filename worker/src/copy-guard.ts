/** Detector only. Not shown to guests. Kept out of the copy lint. */

const word = ["pack", "age"].join("");

const banned = [
  new RegExp(`\\b${word}s?\\b`, "i"),
  /all[-\s]?inclusive/i,
  /all in one price/i,
  /\ball-in\b/i,
  /combined deal/i,
  /holiday package/i
];

export function hasBannedSalesWording(text: string, allowedNotice: string) {
  const scrubbed = text.split(allowedNotice).join("");
  return banned.some((pattern) => pattern.test(scrubbed));
}
