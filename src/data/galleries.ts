import type { ImageMetadata } from 'astro';
import heroYard from '../assets/hero-yard.jpg';
import exteriorHouse from '../assets/exterior-house.jpg';

export interface GalleryPhoto {
  src: ImageMetadata;
  alt: string;
}

interface PhotoEntry {
  file: string;
  alt: string;
}

const modules = import.meta.glob<{ default: ImageMetadata }>(
  '../assets/units/*/*.{jpg,webp}',
  { eager: true },
);

const imageFor = (unit: string, file: string): ImageMetadata => {
  const module = modules[`../assets/units/${unit}/${file}`];
  if (!module) throw new Error(`Missing unit photo: ${unit}/${file}`);
  return module.default;
};

// Curated order: living space, kitchen, bedrooms, bathroom. Shared yard and
// trampoline photos are removed from unit galleries on purpose, so guests can
// compare units; they live in `sharedGallery` instead.
const entries: Record<string, PhotoEntry[]> = {
  ap4: [
    { file: '01-bedroom.jpg', alt: 'Apartman 4 — bračni krevet sa ukrasnim jastucima' },
    {
      file: '02-living-dining.jpg',
      alt: 'Apartman 4 — dnevna soba i trpezarija u otvorenom prostoru',
    },
    {
      file: '03-kitchen-dining.jpg',
      alt: 'Apartman 4 — kuhinja sa aparatom za kafu i stolom za ručavanje',
    },
    { file: '04-sofa-corner.jpg', alt: 'Apartman 4 — ugaona garnitura u dnevnoj sobi' },
    { file: '05-bedroom.jpg', alt: 'Apartman 4 — spavaća soba sa peškirima na krevetu' },
    {
      file: '06-dining-nook.jpg',
      alt: 'Apartman 4 — trpezarijski deo sa belim stolom i stolicama',
    },
    { file: '07-kitchen-bar.jpg', alt: 'Apartman 4 — kuhinjski šank sa barskim stolicama' },
    { file: '08-living-room.jpg', alt: 'Apartman 4 — dnevna soba sa TV-om i garniturom' },
    {
      file: '09-bathroom.jpg',
      alt: 'Apartman 4 — kupatilo sa tušem, WC-om i umivaonikom',
    },
  ],
  ap2: [
    { file: '01-living-room.jpg', alt: 'Apartman 2 — dnevna soba sa garniturom i foteljom' },
    { file: '02-terrace-lounge.jpg', alt: 'Apartman 2 — zastakljena terasa sa foteljama' },
    { file: '03-bathroom.jpg', alt: 'Apartman 2 — kupatilo sa tušem i umivaonikom' },
    {
      file: '04-hallway.jpg',
      alt: 'Apartman 2 — hodnik koji povezuje dnevnu sobu i spavaće sobe',
    },
    { file: '05-bedroom-green.jpg', alt: 'Apartman 2 — spavaća soba sa bračnim krevetom' },
    {
      file: '06-tea-kitchen.jpg',
      alt: 'Apartman 2 — čajna kuhinja sa frižiderom i šporetom',
    },
    { file: '07-terrace-view.jpg', alt: 'Apartman 2 — pogled sa terase na dvorište' },
    { file: '08-bedroom.jpg', alt: 'Apartman 2 — spavaća soba sa peškirima na krevetu' },
    { file: '09-bedroom-twin.jpg', alt: 'Apartman 2 — spavaća soba sa dva ležaja' },
    {
      file: '10-bedroom-single-beds.jpg',
      alt: 'Apartman 2 — spavaća soba sa odvojenim ležajevima',
    },
    {
      file: '11-bedroom-wardrobe.jpg',
      alt: 'Apartman 2 — spavaća soba sa ormarom i foteljom',
    },
    {
      file: '12-bedroom-window.jpg',
      alt: 'Apartman 2 — spavaća soba sa prozorom ka dvorištu',
    },
  ],
  ap1: [
    { file: '01-living-room.jpg', alt: 'Apartman 1 — dnevna soba sa sivom garniturom' },
    { file: '02-bathroom.webp', alt: 'Apartman 1 — kupatilo sa plavim pločicama' },
    { file: '03-kitchen.webp', alt: 'Apartman 1 — kuhinja sa plavim elementima' },
    { file: '04-dining-room.webp', alt: 'Apartman 1 — trpezarija sa plavim stolom' },
    { file: '05-living-room-tv.jpg', alt: 'Apartman 1 — dnevna soba sa TV-om i policama' },
    { file: '06-bedroom-single.jpg', alt: 'Apartman 1 — spavaća soba sa jednim ležajem' },
    {
      file: '07-living-room-open.jpg',
      alt: 'Apartman 1 — dnevna soba otvorena ka kuhinji',
    },
    { file: '08-bedroom-double.jpg', alt: 'Apartman 1 — spavaća soba sa bračnim krevetom' },
  ],
  ap5: [
    { file: '01-kitchen-dining.jpg', alt: 'Apartman 5 — kuhinja i trpezarija' },
    { file: '02-living-room-tv.jpg', alt: 'Apartman 5 — dnevna soba sa TV komodom' },
    { file: '03-living-dining.jpg', alt: 'Apartman 5 — dnevna soba i trpezarija' },
    { file: '04-lamp-detail.jpg', alt: 'Apartman 5 — detalj sa lampom i cvećem' },
    { file: '05-bedroom.jpg', alt: 'Apartman 5 — spavaća soba sa bračnim krevetom' },
    { file: '06-coffee-detail.jpg', alt: 'Apartman 5 — dve šolje kafe na drvenom stolu' },
    { file: '07-bedroom-towels.jpg', alt: 'Apartman 5 — spavaća soba sa peškirima' },
    { file: '08-bathroom.jpg', alt: 'Apartman 5 — kupatilo sa tušem' },
  ],
  studio: [
    { file: '01-terrace.jpg', alt: 'Studio — terasa sa stolom i stolicama' },
    { file: '02-interior-tv.jpg', alt: 'Studio — prostor sa TV-om i čajnom kuhinjom' },
    { file: '03-terrace-angle.jpg', alt: 'Studio — terasa sa pogledom na dvorište' },
    { file: '04-room.jpg', alt: 'Studio — ležaj, sofa i sto u jednom prostoru' },
    { file: '05-dining-nook.jpg', alt: 'Studio — trpezarijski deo sa policom' },
    { file: '06-bed-detail.jpg', alt: 'Studio — bračni ležaj sa peškirima' },
    { file: '07-sideboard-detail.jpg', alt: 'Studio — komoda sa flašom vina i čašama' },
    { file: '08-room-kitchenette.jpg', alt: 'Studio — ležaj i kuhinja u istom prostoru' },
    { file: '09-room-wardrobe.jpg', alt: 'Studio — sofa i ležaj pored ormara' },
    { file: '10-room-tv.jpg', alt: 'Studio — ležaj i TV' },
    { file: '11-kitchen-dining.jpg', alt: 'Studio — kuhinja sa stolom i crvenim stolicama' },
    { file: '12-kitchen.jpg', alt: 'Studio — kuhinjski deo sa sudoperom i šporetom' },
  ],
};

export const unitGalleries: Record<string, GalleryPhoto[]> = Object.fromEntries(
  Object.entries(entries).map(([unit, photos]) => [
    unit,
    photos.map((photo) => ({ src: imageFor(unit, photo.file), alt: photo.alt })),
  ]),
);

export const sharedGallery: GalleryPhoto[] = [
  {
    src: heroYard,
    alt: 'Dvorište Podinario — travnjak i mesto za sedenje',
  },
  {
    src: exteriorHouse,
    alt: 'Kuća Podinario sa dvorištem i parkingom',
  },
  {
    src: imageFor('shared', 'yard-playground.jpg'),
    alt: 'Dvorište Podinario — trampolina i prostor za decu',
  },
  {
    src: imageFor('shared', 'trampoline.jpg'),
    alt: 'Trampolina u dvorištu Podinario',
  },
];

export const getGallery = (unitId: string): GalleryPhoto[] => unitGalleries[unitId] ?? [];
