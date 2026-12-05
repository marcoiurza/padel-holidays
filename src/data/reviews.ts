/**
 * The seven approved reviews from the live site, retrieved 5 Dec 2026.
 * Text, names, titles and star ratings are verbatim. Nothing else is published as a review.
 */

export const reviewCount = 7;
export const reviewAverage = 5;

export interface ReviewPhoto {
  src: string;
  width: number;
  height: number;
  alt: string;
}

export interface Review {
  slug: string;
  name: string;
  title: string | null;
  content: string;
  dateLabel: string;
  datePublished: string;
  rating: 5;
  place: "Watamu, Kenya";
  photos: ReviewPhoto[];
}

const shot = (file: string, width: number, height: number, name: string, date: string): ReviewPhoto => ({
  src: `/images/real/reviews/${file}.webp`,
  width,
  height,
  alt: `Guest photo attached to ${name}'s review, ${date}.`
});

export const reviews: Review[] = [
  {
    slug: "john-cumming",
    name: "John Cumming",
    title: null,
    content:
      "What a fantastic trip. Many congratulations to Marco for putting such a well thought out trip together. The coaching from Oscar whose knowledge, energy and enthusiasm was absolutely first class.. Everybody visibly improved over the five days and the end of tour tournament was nail biting all the way to the end. There is plenty of downtime to relax or explore and the food cooked by the in house chef was always delicious. Padel, sun,sand, safari and a great bunch of people ... Get booking!! ... What a blast",
    dateLabel: "January 2026",
    datePublished: "2026-01-17",
    rating: 5,
    place: "Watamu, Kenya",
    photos: [
      shot("john-0", 800, 602, "John Cumming", "January 2026"),
      shot("john-1", 800, 544, "John Cumming", "January 2026"),
      shot("john-2", 800, 602, "John Cumming", "January 2026"),
      shot("john-3", 800, 1066, "John Cumming", "January 2026"),
      shot("john-4", 800, 1066, "John Cumming", "January 2026")
    ]
  },
  {
    slug: "ksenia-denisova",
    name: "Ksenia Denisova",
    title: "Unique experience",
    content:
      "Absolutely unique experience – spot-on balance of padel training and off‑court activities. The safari was unforgettable and everything was very well organised. Highly recommend.",
    dateLabel: "January 2026",
    datePublished: "2026-01-15",
    rating: 5,
    place: "Watamu, Kenya",
    photos: [
      shot("ksenia-0", 800, 1066, "Ksenia Denisova", "January 2026"),
      shot("ksenia-1", 800, 1066, "Ksenia Denisova", "January 2026"),
      shot("ksenia-2", 800, 600, "Ksenia Denisova", "January 2026"),
      shot("ksenia-3", 800, 600, "Ksenia Denisova", "January 2026")
    ]
  },
  {
    slug: "anastasia",
    name: "Anastasia",
    title: null,
    content:
      "The perfect combination of padel lessons and social play at a super nice club. Also had plenty of time during the day to explore beautiful local beaches - this part of Kenya is stunning. In house chef was a treat. I CANT WAIT TO RETURN. ",
    dateLabel: "January 2026",
    datePublished: "2026-01-06",
    rating: 5,
    place: "Watamu, Kenya",
    photos: []
  },
  {
    slug: "chris-elliott",
    name: "Chris Elliott",
    title: "Padel, Beach, Safari - what’s not to love!",
    content:
      "Excellent trip with a well-balanced itinerary.\nCoaching excellent and Padel Holidays were always on hand to ensure everything ran smoothly. The Kenya trips are moving to new accommodation next year that looks outstanding. Would recommend.",
    dateLabel: "December 2025",
    datePublished: "2025-12-18",
    rating: 5,
    place: "Watamu, Kenya",
    photos: [
      shot("chris-0", 800, 600, "Chris Elliott", "December 2025"),
      shot("chris-1", 800, 336, "Chris Elliott", "December 2025"),
      shot("chris-2", 800, 600, "Chris Elliott", "December 2025"),
      shot("chris-3", 800, 533, "Chris Elliott", "December 2025"),
      shot("chris-4", 800, 557, "Chris Elliott", "December 2025")
    ]
  },
  {
    slug: "ben-stone",
    name: "Ben Stone",
    title: "Trip of a lifetime",
    content:
      "There is nothing I would change about the padel trip the food was amazing cooked by the in-house local chef, The padel was amazing helped a lot by Oscar the coach who was also a huge personality in the group. I managed to meet some amazing people on the trip and create some amazing memories. \n\nMarco has done an amazing job with organising everything and everything ran extremely smoothly so full credit to him for organising it all and make sure that everyone was well looked after, his knowledge of the local area is also super useful getting us to the best spots for sunset and gym as well as some water sports. \n\nAs a whole this trip was amazing and I would highly recommend it to anyone wanting to improve their padel while being in an amazing country with amazing people. \n\nHuge thanks to Marco for organising! ",
    dateLabel: "December 2025",
    datePublished: "2025-12-18",
    rating: 5,
    place: "Watamu, Kenya",
    photos: [
      shot("ben-0", 800, 1422, "Ben Stone", "December 2025"),
      shot("ben-1", 800, 1422, "Ben Stone", "December 2025"),
      shot("ben-2", 800, 600, "Ben Stone", "December 2025"),
      shot("ben-3", 800, 600, "Ben Stone", "December 2025"),
      shot("ben-4", 800, 1422, "Ben Stone", "December 2025")
    ]
  },
  {
    slug: "alex",
    name: "Alex",
    title: "Unreal 10 days",
    content:
      "Every day had a new high! Amazing level coaching at a beautiful little club with brilliant staff, well organised matches and activities.\nBrilliantly organised throughout by Marco, and did an amazing job to make the whole group feel like a team. Gem of a town on the Indian Ocean with such amazing people! Would definitely recommend and would definitely go again! ",
    dateLabel: "December 2025",
    datePublished: "2025-12-17",
    rating: 5,
    place: "Watamu, Kenya",
    photos: [
      shot("alex-0", 1200, 899, "Alex", "December 2025"),
      shot("alex-1", 1200, 1600, "Alex", "December 2025"),
      shot("alex-2", 1200, 1600, "Alex", "December 2025"),
      shot("alex-3", 1200, 1600, "Alex", "December 2025"),
      shot("alex-4", 1200, 1600, "Alex", "December 2025")
    ]
  },
  {
    slug: "stefano-savoldelli",
    name: "Stefano Savoldelli",
    title: "The only real African padel gateway",
    content:
      "Had a fantastic time at the padel retreat in Watamu. The whole experience was super well organized and struck a great balance between padel, relaxing, and enjoying the destination. \n\nThe training sessions and matches were fun and well run, and the atmosphere was very friendly throughout. Huge thanks to Marco for organizing everything so smoothly, and to the padel court staff for being so welcoming and helpful. \n\nWould definitely recommend to anyone looking for a padel trip with a great vibe.",
    dateLabel: "December 2025",
    datePublished: "2025-12-15",
    rating: 5,
    place: "Watamu, Kenya",
    photos: []
  }
];

/** Card length only. The reviews page keeps the full text. */
export function cardText(content: string, max = 220): { text: string; trimmed: boolean } {
  const flat = content.replace(/\s+/g, " ").trim();
  if (flat.length <= max) return { text: flat, trimmed: false };
  const slice = flat.slice(0, max);
  const space = slice.lastIndexOf(" ");
  const base = (space > 40 ? slice.slice(0, space) : slice).replace(/[\s.,;:]+$/u, "");
  return { text: `${base}…`, trimmed: true };
}
