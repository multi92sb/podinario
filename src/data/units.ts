import type { ImageMetadata } from 'astro';
import ap1Cover from '../assets/units/ap1.jpg';
import ap2Cover from '../assets/units/ap2.jpg';
import ap4Cover from '../assets/units/ap4.jpg';
import ap5Cover from '../assets/units/ap5.jpg';
import studioCover from '../assets/units/studio.jpg';

export interface Unit {
  id: string;
  slug: string;
  name: string;
  size: number;
  guests: number;
  bedrooms: number;
  price: number;
  shortDescription: string;
  description: string;
  rooms: string[];
  amenities: string[];
  cover: ImageMetadata;
  coverAlt: string;
}

export const commonAmenities = [
  'Wi-Fi',
  'Terasa',
  'Obezbeđen parking u dvorištu',
  'Kuhinja sa frižiderom i šporetom',
  'Flat-screen TV sa satelitskim kanalima',
  'Sopstveno kupatilo sa tušem i toaletnim priborom',
  'Posteljina i peškiri',
  'Roštilj u dvorištu',
  'Igralište i trampolina za decu',
  'Transfer po dogovoru',
  'Ljubimci dobrodošli, bez doplate',
  'Zabranjeno pušenje',
];

export const units: Unit[] = [
  {
    id: 'ap4',
    slug: 'apartman-4',
    name: 'Apartman 4',
    size: 50,
    guests: 5,
    bedrooms: 1,
    price: 50,
    shortDescription:
      'Nov apartman sa dnevnom sobom, velikom trpezarijom i terasom — za do pet osoba.',
    description:
      'Apartman 4 je naš najnoviji apartman. Ima dnevnu sobu, spavaću sobu, veliku trpezariju, kupatilo i terasu. Uređen je za udoban boravak porodice ili manje grupe prijatelja.',
    rooms: ['Dnevna soba', 'Spavaća soba', 'Velika trpezarija', 'Kupatilo'],
    amenities: commonAmenities,
    cover: ap4Cover,
    coverAlt: 'Apartman 4 — dnevna soba sa trosedom i trpezarijom',
  },
  {
    id: 'ap2',
    slug: 'apartman-2',
    name: 'Apartman 2',
    size: 70,
    guests: 7,
    bedrooms: 2,
    price: 40,
    shortDescription:
      'Prostran apartman sa dve spavaće sobe i dve terase, idealan za porodice.',
    description:
      'Apartman 2 ima 70 m²: dnevnu sobu, dve spavaće sobe, čajnu kuhinju, kupatilo i dve terase. Dovoljno prostora za šest odraslih osoba i dodatni ležaj.',
    rooms: ['Dnevna soba', '2 spavaće sobe', 'Čajna kuhinja', 'Kupatilo', '2 terase'],
    amenities: commonAmenities,
    cover: ap2Cover,
    coverAlt: 'Apartman 2 — dnevna soba sa garniturom i stolom',
  },
  {
    id: 'ap1',
    slug: 'apartman-1',
    name: 'Apartman 1',
    size: 70,
    guests: 7,
    bedrooms: 2,
    price: 40,
    shortDescription:
      'Apartman od 70 m² sa velikom kuhinjom, trpezarijom i dve spavaće sobe.',
    description:
      'Apartman 1 ima 70 m²: dnevnu sobu, dve spavaće sobe, trpezariju, veliku kuhinju, kupatilo i terasu. Praktičan raspored čini ga dobrim izborom za duži odmor sa porodicom.',
    rooms: ['Dnevna soba', '2 spavaće sobe', 'Trpezarija', 'Velika kuhinja', 'Kupatilo'],
    amenities: commonAmenities,
    cover: ap1Cover,
    coverAlt: 'Apartman 1 — dnevna soba sa plavim detaljima i TV-om',
  },
  {
    id: 'ap5',
    slug: 'apartman-5',
    name: 'Apartman 5',
    size: 40,
    guests: 4,
    bedrooms: 1,
    price: 40,
    shortDescription:
      'Kompaktan apartman sa jednom spavaćom sobom, kuhinjom i terasom.',
    description:
      'Apartman 5 ima 40 m²: dnevnu sobu, spavaću sobu, trpezariju, kuhinju, kupatilo i terasu. Odličan izbor za četiri osobe koje žele miran i praktičan smeštaj.',
    rooms: ['Dnevna soba', 'Spavaća soba', 'Trpezarija', 'Kuhinja', 'Kupatilo'],
    amenities: commonAmenities,
    cover: ap5Cover,
    coverAlt: 'Apartman 5 — dnevna soba sa garniturom i trpezarijom',
  },
  {
    id: 'studio',
    slug: 'studio',
    name: 'Studio',
    size: 30,
    guests: 3,
    bedrooms: 0,
    price: 30,
    shortDescription:
      'Studio od 30 m² sa kuhinjom i terasom — za dve do tri osobe.',
    description:
      'Studio ima 30 m² i jedinstven prostor sa ležajem, sedišnim delom, trpezarijom i kuhinjom, plus kupatilo i terasu. Idealan je za kraći odmor, par ili putovanje u dvoje.',
    rooms: ['Jedinstven prostor', 'Trpezarija', 'Kuhinja', 'Kupatilo'],
    amenities: commonAmenities,
    cover: studioCover,
    coverAlt: 'Studio — ležaj, sofa i trpezarijski deo u jednom prostoru',
  },
];

export const getUnit = (slug: string) => units.find((unit) => unit.slug === slug);

export const unitPath = (unit: Unit) => `/smestaj/${unit.slug}/`;

export const priceLabel = (unit: Unit) => `${unit.price} €`;

export const guestsLabel = (guests: number) =>
  `${guests} ${guests >= 5 ? 'gostiju' : 'gosta'}`;

export const bedroomsLabel = (bedrooms: number) => {
  if (bedrooms === 0) return 'Studio';
  if (bedrooms === 1) return '1 spavaća soba';
  return `${bedrooms} spavaće sobe`;
};
