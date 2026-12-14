export const site = {
  name: 'Podinario',
  legalName: 'Podinario Sokobanja',
  url: 'https://podinario.rs',
  description:
    'Privatni smeštaj u Sokobanji — četiri apartmana i studio, Wi-Fi, terasa i obezbeđen parking, na desetak minuta od gradskog šetališta i blizu Akva parka.',
  address: {
    street: 'Gavrila Principa 2',
    city: 'Sokobanja',
    postalCode: '18230',
    country: 'RS',
  },
  phone: '+381 64 27 18 637',
  phoneHref: '+381642718637',
  email: 'milos92mijajlovic@gmail.com',
  social: {
    facebook: 'https://www.facebook.com/PodinarioSokobanja',
    instagram: 'https://www.instagram.com/podinario_sokobanja/',
    booking: 'https://www.booking.com/hotel/rs/podinario-sokobanja.sr.html',
    googleMaps: 'https://maps.google.com/?cid=17580138435427987775',
  },
  bookingRating: '9.8',
  hostRating: '10',
  reviewCount: '26',
  policies: {
    checkIn: '13:30–23:30',
    checkOut: '10:00–11:00',
    payment: 'Samo gotovina',
    pets: 'Ljubimci dobrodošli, bez doplate',
    smoking: 'Zabranjeno pušenje',
  },
  years: '20+',
  coordinates: {
    // Matches the pin on the Google Business Profile so the site and Maps agree.
    latitude: 43.6448636,
    longitude: 21.8623719,
  },
} as const;

export const navigation = [
  { label: 'Početna', href: '/' },
  { label: 'Smeštaj', href: '/smestaj/' },
  { label: 'Sokobanja', href: '/sokobanja/' },
  { label: 'Galerija', href: '/galerija/' },
  { label: 'Kontakt', href: '/#kontakt' },
] as const;

export const mailtoInquiry = (subject = 'Upit za smeštaj — Podinario') =>
  `mailto:${site.email}?subject=${encodeURIComponent(subject)}`;
