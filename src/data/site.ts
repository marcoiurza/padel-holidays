/** Site-wide facts for the Direction B preview. Prices are placeholders. */

export const siteUrl = "https://padel-holidays.com";
export const siteName = "Padel Holidays";
export const slogan = "The group trip, sorted.";
export const promise =
  "Great place to stay. Great padel. Nobody left to sort anything out.";

/** Preview unless a launch build sets PUBLIC_PREVIEW=false. */
export const isPreview = import.meta.env.PUBLIC_PREVIEW !== "false";

/** Empty on the preview. A Worker or Formspree URL can be set at build time. */
export const formEndpoint = import.meta.env.PUBLIC_FORM_ENDPOINT ?? "";

export const instagram = "https://www.instagram.com/padel.holidays/";

export const nav = [
  { href: "/trips", label: "Trips" },
  { href: "/destinations", label: "Destinations" },
  { href: "/how-it-works", label: "How it works" },
  { href: "/groups", label: "Groups" },
  { href: "/faq", label: "FAQ" }
] as const;

export type PhotoKey = "group" | "court" | "dinner" | "sunset" | "watamu";

export interface Photo {
  src: string;
  srcset: string;
  width: number;
  height: number;
  alt: string;
  credit: string;
  position?: string;
}

export const photos: Record<PhotoKey, Photo> = {
  group: {
    src: "/images/group-golden-hour-960.webp",
    srcset:
      "/images/group-golden-hour-800.webp 800w, /images/group-golden-hour-960.webp 960w",
    width: 960,
    height: 640,
    alt: "Stand-in photo of four friends with their arms around each other, seen from behind, in low sun. Not a Padel Holidays group.",
    credit: "Stand-in · StockSnap, CC0",
    position: "center 35%"
  },
  court: {
    src: "/images/court-1439.webp",
    srcset: "/images/court-800.webp 800w, /images/court-1439.webp 1439w",
    width: 1439,
    height: 1039,
    alt: "Stand-in photo of an outdoor padel court with a blue surface and glass walls. Not our club.",
    credit: "Stand-in · OCHAPPS, CC BY-SA 4.0",
    position: "center 62%"
  },
  dinner: {
    src: "/images/dinner-1600.webp",
    srcset: "/images/dinner-800.webp 800w, /images/dinner-1600.webp 1600w",
    width: 1600,
    height: 1065,
    alt: "Stand-in photo of friends laughing over dinner. Not our guests, and not our restaurant.",
    credit: "Stand-in · PattayaPatrol, CC BY-SA 4.0",
    position: "center 45%"
  },
  sunset: {
    src: "/images/sunset-960.webp",
    srcset: "/images/sunset-800.webp 800w, /images/sunset-960.webp 960w",
    width: 960,
    height: 720,
    alt: "Stand-in photo of a tropical sunset between two palm trees. Not a photograph of Watamu, and not our hotel.",
    credit: "Stand-in · StockSnap, CC0",
    position: "center 40%"
  },
  watamu: {
    src: "/images/watamu-beach-1600.webp",
    srcset:
      "/images/watamu-beach-800.webp 800w, /images/watamu-beach-1600.webp 1600w",
    width: 1600,
    height: 1066,
    alt: "Stand-in photo of Watamu beach, Kenya: white sand, the Indian Ocean, and trees along the shore. Not our hotel.",
    credit: "Stand-in · Alsandro, CC BY-SA 3.0",
    position: "72% 42%"
  }
};

export const pricePlaceholder = "From EUR X,XXX pp";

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
    nights: "3–4 nights",
    card: "A long weekend of padel, sun and a long lunch.",
    lede: "You arrive, you play, you eat together once, you go home before anyone has to become the travel agent.",
    photo: "court",
    tone: "sand",
    fits: "The Spain trip, once the town is chosen. Other places can use the same shape later.",
    included: [
      "A place to stay, for the whole group",
      "Court time across the weekend (the hours go in the quote)",
      "One group dinner",
      "A named host from arrival to the last session"
    ],
    excluded: [
      "Flights, and getting to the first hotel",
      "Travel insurance",
      "Lunches and drinks, unless the quote lists them",
      "A single room, unless you ask and we can do it"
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
    nights: "5–7 nights",
    card: "A proper week. Coaching, match play, and real time off.",
    lede: "Enough days that the beginners stop apologising, and enough afternoons that nobody lives on the court.",
    photo: "dinner",
    tone: "ink",
    fits: "Spain or Watamu. We say which one in the quote. We do not sell both as the same week.",
    included: [
      "A place to stay",
      "Coached padel and match play (the hours go in the quote)",
      "A named host, there all week",
      "Group dinners on the evenings the quote lists"
    ],
    excluded: [
      "Flights",
      "Travel insurance",
      "Anything that is not written in the price",
      "A coach's biography. We publish a name when we can stand behind it."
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
    nights: "Signature week · Watamu",
    card: "The celebration trip. Birthdays, milestones, the big one.",
    lede: "A week in Watamu for a group that wants the place, the padel, and someone else holding the list.",
    photo: "sunset",
    tone: "photo",
    fits: "Watamu, Kenya only. This is the one with the longer stay and the day away from the courts.",
    included: [
      "The group staying together (the exact place is confirmed in the quote, not on this page)",
      "Padel on the days the quote lists, with a coach",
      "A named host from the airport to the last dinner",
      "Meals the quote names. A cook is part of the working plan, not a promise until it is written down.",
      "One day out towards the park. The working plan says Tsavo. The operator, the day and what is included are confirmed in the quote."
    ],
    excluded: [
      "Flights",
      "Kenya entry paperwork and insurance (see the verify note on the Watamu page)",
      "Drinks beyond the meals in the quote",
      "A fixed guest count. The minimum is not set yet."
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
      "Group padel trips to Watamu and Spain. One price per person, a host on the trip, and nobody left sorting the admin. Get a group quote."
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
      "Three formats: Quick Set, Full Match and Golden Point. Working names. Stay tiers change the room, not the padel. Prices are placeholders."
  },
  {
    path: "/trips/quick-set",
    title: "Quick Set · 3–4 nights · Padel Holidays",
    description:
      "A long padel weekend for a group. Stay, court time, one dinner, a host. Working name. Price confirmed in writing. Flights not included."
  },
  {
    path: "/trips/full-match",
    title: "Full Match · 5–7 nights · Padel Holidays",
    description:
      "A padel week for a group. Coaching, match play, time off, a host. Working name. One price per person in writing. Flights not included."
  },
  {
    path: "/trips/golden-point",
    title: "Golden Point · Watamu week · Padel Holidays",
    description:
      "The Watamu celebration week for a group. Padel, a host, and a day away from the courts. Working name. Details confirmed in the quote."
  },
  {
    path: "/destinations",
    title: "Destinations · Padel Holidays",
    description:
      "Two places live: Watamu, Kenya and Spain. Spain's town is still to confirm. More places only after these ones are running properly."
  },
  {
    path: "/destinations/watamu",
    title: "Watamu, Kenya · Padel Holidays",
    description:
      "A group padel week on the Kenya coast. Indian Ocean, courts, a host. Safari day and entry rules are marked as still to confirm."
  },
  {
    path: "/destinations/spain",
    title: "Spain · Padel Holidays",
    description:
      "Spain is live as a destination. The town, the club and the stay are not chosen yet. This page does not invent them."
  },
  {
    path: "/destinations/coming-soon",
    title: "More places · Padel Holidays",
    description:
      "More destinations are not listed yet. Tell us where your group wants to go. We add a place slowly, not a catalogue of four hundred."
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
      "Padel trips for groups, so one person never has to run it. Hosts are named on each trip. Names and photos are still to come."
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
      "Tell us the group, the dates and the place. This preview form does not send anything unless a form endpoint is connected."
  },
  {
    path: "/credits",
    title: "Photo credits · Padel Holidays",
    description:
      "Stand-in photos on this preview, with creator, licence and source. Launch photography will be our own, with consent."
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
      "Draft booking conditions. Not in force. Deposits, cancellations and minimum numbers are not set. No financial protection is offered."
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
    sameAs: [instagram]
  }).replace(/</g, "\\u003c");
}
