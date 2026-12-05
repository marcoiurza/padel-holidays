import type { Destination } from "./offer";

export interface PlaceCopy {
  headline: string;
  intro: string;
  highlights: string[];
  areasIntro: string;
  areas: { name: string; line: string }[];
  /** Official tourist board only. No venue sites. */
  tourismUrl: string;
  tourismLabel: string;
}

export const placeCopy: Record<string, PlaceCopy> = {
  mallorca: {
    headline: "Mallorca. Padel by day, Palma by night.",
    intro: "Palma has big padel clubs, a walkable old town and a city beach. We run the padel for your group of 8 or more, and you plan the rest.",
    highlights: [
      "Palma's biggest padel club has 16 courts.",
      "Coaching in English, with Oscar plus a local coach.",
      "A welcome dinner and social events built around your group.",
      "Fly into Palma (PMI)."
    ],
    areasIntro: "Our padel venues are on the west side of Palma, a short taxi ride from the centre. Check the journey on a map.",
    areas: [
      { name: "Palma old town (Casco Antiguo)", line: "Cathedral, tapas and cocktail bars. Walkable at night." },
      { name: "Santa Catalina", line: "The food-market district west of the old town. Restaurants and bars, and closer to the courts." },
      { name: "Portixol and Molinar", line: "Seafront east of the centre. Quieter, with beach clubs and restaurants." },
      { name: "Playa de Palma (S'Arenal)", line: "A long city beach near the airport. Lively." }
    ],
    tourismUrl: "https://www.infomallorca.net/en",
    tourismLabel: "Consell de Mallorca, official tourism"
  },
  marbella: {
    headline: "Marbella. Glass courts and golden hours.",
    intro: "Nueva Andalucía has some of the biggest padel clubs on the Costa del Sol, and the marina at Puerto Banús is a short taxi ride away for dinner. We run the padel for your group, and you pick where to stay.",
    highlights: [
      "Clubs with 6 to 18 courts in one district.",
      "Coaching in English with Oscar plus a local coach.",
      "Beach-club afternoons between sessions.",
      "Fly into Málaga (AGP)."
    ],
    areasIntro: "The big padel clubs are in Nueva Andalucía. The rest is a short taxi ride. Check the journey on a map.",
    areas: [
      { name: "Nueva Andalucía", line: "The Golf Valley. Padel clubs, restaurants, and Puerto Banús close by." },
      { name: "Puerto Banús", line: "The marina. Restaurants, bars and nightlife." },
      { name: "Marbella town and the Golden Mile", line: "The old town, the seafront and the beach clubs." },
      { name: "San Pedro de Alcántara and Estepona", line: "Quieter, more local, further from the main clubs." }
    ],
    tourismUrl: "https://www.visitmarbella.com/",
    tourismLabel: "Marbella tourism board"
  },
  valencia: {
    headline: "Valencia. Padel, paella, the beach.",
    intro: "A big city with a city beach, great food and some of the best-value courts in Spain. We run the padel for your group of 8 or more, and you plan the rest.",
    highlights: [
      "Courts in indoor and outdoor clubs a short train or taxi ride from the centre.",
      "English-speaking coaching academies in town, plus Oscar.",
      "Paella on the beach on your free afternoon.",
      "Fly into Valencia (VLC)."
    ],
    areasIntro: "Valencia's padel clubs sit in the suburbs: Alfafar, Paterna, La Pobla de Vallbona and Catarroja. Plan on a taxi, or a local train for some. Check the journey on a map.",
    areas: [
      { name: "Ruzafa (Russafa)", line: "Restaurants, bars and cafés. Our pick for evenings out." },
      { name: "El Carmen", line: "The old town. Historic, lively at night." },
      { name: "Malvarrosa, Las Arenas and Cabanyal", line: "The city beach and seafront." },
      { name: "City of Arts and Sciences area", line: "Modern, spacious, close to the river park." }
    ],
    tourismUrl: "https://www.visitvalencia.com/en",
    tourismLabel: "Visit Valencia, official tourism"
  },
  algarve: {
    headline: "The Algarve. Padel on the cliffs.",
    intro: "Golden cliffs, long beaches and padel clubs from Lagos to Quinta do Lago. We're lining up the clubs and coaches now.",
    highlights: [
      "Clubs from the Pine Cliffs resort to the Praia da Luz coast.",
      "Direct flights into Faro (FAO).",
      "Coaching in English."
    ],
    areasIntro: "The clubs run from the central coast to the west. Check the journey to the courts on a map before you book.",
    areas: [
      { name: "Vilamoura", line: "Marina, bars and golf." },
      { name: "Albufeira", line: "The old town and the lively centre. Close to the Pine Cliffs area." },
      { name: "Quinta do Lago and Vale do Lobo", line: "Resort areas near Almancil. Quiet and upmarket." },
      { name: "Lagos and Praia da Luz", line: "Cliffs, small beaches and a quieter evening." }
    ],
    tourismUrl: "https://www.visitalgarve.pt/en",
    tourismLabel: "Visit Algarve, official tourism"
  },
  "lake-como": {
    headline: "Lake Como. Padel next to the lake.",
    intro: "Como has a big covered padel centre a few steps from the water, so the weather never picks the day. Easy to reach from Milan, and a short drive from Switzerland.",
    highlights: [
      "A padel centre with 9 covered courts and 2 outdoor.",
      "Coaching in English.",
      "Aperitivo by the lake after the last match.",
      "Fly into Milan (MXP, LIN or BGY) or Lugano (LUG)."
    ],
    areasIntro: "The big padel centre is in Como itself. The other towns are a drive around the lake. Check the journey on a map.",
    areas: [
      { name: "Como", line: "The lakefront and the old town. The big padel centre is in Como itself." },
      { name: "Cernobbio", line: "Lakeside, just north of Como." },
      { name: "Lecco", line: "The eastern arm of the lake. Quieter and more local." },
      { name: "Menaggio", line: "The western shore. Small town, lake views, a padel club in town." }
    ],
    tourismUrl: "https://www.in-lombardia.it/en",
    tourismLabel: "inLombardia, official tourism"
  },
  tenerife: {
    headline: "Tenerife. Winter padel in the sun.",
    intro: "The south of the island stays warm while Europe is cold, with padel clubs in La Caleta, El Galeón and Los Cristianos. We're lining up the clubs and coaches now.",
    highlights: [
      "Outdoor and indoor courts.",
      "Coaching in English.",
      "Warm evenings for the welcome dinner.",
      "Fly into Tenerife South (TFS)."
    ],
    areasIntro: "Stay in the south, near the clubs. Check the journey on a map before you book.",
    areas: [
      { name: "Costa Adeje", line: "Resorts, restaurants and beaches." },
      { name: "La Caleta", line: "A quieter fishing-village feel, next to two padel clubs." },
      { name: "Playa de las Américas", line: "The busiest nightlife strip." },
      { name: "Los Cristianos", line: "A working port town with a promenade and beach." }
    ],
    tourismUrl: "https://www.webtenerife.co.uk/",
    tourismLabel: "Turismo de Tenerife"
  }
};

export function publicPriceLine(place: Destination) {
  if (!place.showPrice) {
    if (place.status === "on-request") {
      return "Price on request. Tell us your dates and group size and we quote the padel.";
    }
    return "Price on request.";
  }
  const quick = place.quickSet ? `${place.quickSet.fromLabel} for 4 days of padel.` : "Quick Set is not offered here.";
  return `${quick} ${place.fullMatch.fromLabel} for 6 days. Per person, accommodation not included.`;
}
