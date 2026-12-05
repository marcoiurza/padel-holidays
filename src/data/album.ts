import manifest from "../../public/images/real/album/manifest.json";

type Raw = (typeof manifest.photos)[number];

export interface AlbumPhoto {
  id: string;
  number: number;
  src: string;
  src1200: string;
  srcset: string;
  width: number;
  height: number;
  alt: string;
  credit: string;
  suggested: string;
}

const trip = "Watamu, December 2025";

function build(raw: Raw): AlbumPhoto {
  return {
    id: raw.id,
    number: raw.shortlist_number,
    src: raw.src,
    src1200: raw.src_1200,
    srcset: `${raw.src_1200} ${raw.width_1200}w, ${raw.src} ${raw.width}w`,
    width: raw.width,
    height: raw.height,
    alt: raw.alt,
    credit: `${raw.credit} · ${trip}`,
    suggested: raw.suggested_use
  };
}

export const albumPhotos: AlbumPhoto[] = manifest.photos.map(build);

const byId = new Map(albumPhotos.map((photo) => [photo.id, photo]));

export function album(id: string): AlbumPhoto {
  const photo = byId.get(id);
  if (!photo) throw new Error(`Missing album photo ${id}`);
  return photo;
}

/** Where each album frame is used. Review-page photos stay with their reviews. */
export const albumPlaced: Record<string, string> = {
  "watamu-beach-palms": "Watamu page hero, home destination card, destinations index",
  "watamu-sunset-terrace": "Watamu activities",
  "watamu-padel-golden-hour": "Home hero and the social share image",
  "watamu-padel-rackets": "Watamu padel",
  "watamu-group-court-night": "Home social proof, groups page",
  "watamu-group-court-dusk": "About page",
  "watamu-on-court-night-rally": "Watamu padel. Nobody in this frame is named as Oscar",
  "watamu-padel-house-sign": "Watamu padel",
  "watamu-trip-shirts-bar": "Groups and celebrations",
  "watamu-villa-pool-pavilion": "Watamu stay",
  "watamu-villa-pool-empty": "Watamu stay",
  "watamu-dinner-long-table": "Full Match card, groups page, home",
  "watamu-dhow-pepo-ndogo": "Watamu activities",
  "watamu-coast-from-water": "Watamu activities",
  "watamu-safari-sunset-trees": "Golden Point card and page, Watamu safari",
  "watamu-safari-elephants-herd": "Watamu safari",
  "watamu-safari-elephant-and-calf": "Watamu safari",
  "watamu-dusk-bay-lounge": "Home",
  "watamu-beach-palms-portrait": "Watamu stay"
};
