import type { Unit } from '../data/units';
import { site } from './site';

const amenity = (name: string) => ({
  '@type': 'LocationFeatureSpecification',
  name,
  value: true,
});

export const lodgingBusinessSchema = {
  '@context': 'https://schema.org',
  '@type': 'LodgingBusiness',
  name: site.legalName,
  description: site.description,
  url: site.url,
  telephone: site.phone,
  email: site.email,
  image: `${site.url}/og-default.jpg`,
  priceRange: '30–50 €',
  address: {
    '@type': 'PostalAddress',
    streetAddress: site.address.street,
    addressLocality: site.address.city,
    postalCode: site.address.postalCode,
    addressCountry: site.address.country,
  },
  geo: {
    '@type': 'GeoCoordinates',
    latitude: site.coordinates.latitude,
    longitude: site.coordinates.longitude,
  },
  hasMap: site.social.googleMaps,
  amenityFeature: [
    amenity('Wi-Fi'),
    amenity('Terasa'),
    amenity('Obezbeđen parking'),
    amenity('Dvorište'),
    amenity('Trampolina'),
  ],
  numberOfRooms: 5,
  checkinTime: '13:30',
  checkoutTime: '10:00',
  paymentAccepted: site.policies.payment,
  petsAllowed: true,
  smokingAllowed: false,
  sameAs: [
    site.social.facebook,
    site.social.instagram,
    site.social.booking,
    site.social.googleMaps,
  ],
};

export const websiteSchema = {
  '@context': 'https://schema.org',
  '@type': 'WebSite',
  name: site.legalName,
  url: site.url,
  inLanguage: 'sr-Latn-RS',
};

export const unitSchema = (unit: Unit, imageUrl: string) => ({
  '@context': 'https://schema.org',
  '@type': 'Apartment',
  name: `${unit.name} — ${site.legalName}`,
  description: unit.description,
  url: `${site.url}/smestaj/${unit.slug}/`,
  image: imageUrl,
  ...(unit.bedrooms > 0 ? { numberOfRooms: unit.bedrooms } : {}),
  occupancy: {
    '@type': 'QuantitativeValue',
    maxValue: unit.guests,
  },
  floorSize: {
    '@type': 'QuantitativeValue',
    value: unit.size,
    unitCode: 'MTK',
  },
  address: {
    '@type': 'PostalAddress',
    streetAddress: site.address.street,
    addressLocality: site.address.city,
    postalCode: site.address.postalCode,
    addressCountry: site.address.country,
  },
  geo: {
    '@type': 'GeoCoordinates',
    latitude: site.coordinates.latitude,
    longitude: site.coordinates.longitude,
  },
  containedInPlace: {
    '@type': 'LodgingBusiness',
    name: site.legalName,
    url: site.url,
  },
  amenityFeature: [...unit.rooms, ...unit.amenities].map(amenity),
  offers: {
    '@type': 'Offer',
    price: unit.price,
    priceCurrency: 'EUR',
    availability: 'https://schema.org/InStock',
    priceSpecification: {
      '@type': 'UnitPriceSpecification',
      price: unit.price,
      priceCurrency: 'EUR',
      unitText: 'noć',
    },
  },
});

export const faqSchema = (items: { q: string; a: string }[]) => ({
  '@context': 'https://schema.org',
  '@type': 'FAQPage',
  mainEntity: items.map((item) => ({
    '@type': 'Question',
    name: item.q,
    acceptedAnswer: {
      '@type': 'Answer',
      text: item.a,
    },
  })),
});

export const breadcrumbSchema = (items: { name: string; path: string }[]) => ({
  '@context': 'https://schema.org',
  '@type': 'BreadcrumbList',
  itemListElement: items.map((item, index) => ({
    '@type': 'ListItem',
    position: index + 1,
    name: item.name,
    item: `${site.url}${item.path}`,
  })),
});

export const attractionSchema = (attraction: {
  slug: string;
  name: string;
  metaDescription: string;
}) => ({
  '@context': 'https://schema.org',
  '@type': 'TouristAttraction',
  name: attraction.name,
  description: attraction.metaDescription,
  url: `${site.url}/sokobanja/atrakcije/${attraction.slug}/`,
  isAccessibleForFree: attraction.slug !== 'akva-park',
  address: {
    '@type': 'PostalAddress',
    addressLocality: site.address.city,
    addressRegion: 'Srbija',
    addressCountry: site.address.country,
  },
});
