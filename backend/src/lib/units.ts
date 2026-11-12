export interface UnitConfig {
  id: string;
  slug: string;
  name: string;
  capacity: number;
  price: number;
}

/**
 * Public unit facts. Keep in sync with src/data/units.ts in the frontend.
 * Capacity is the maximum number of guests, including the extra bed.
 */
export const UNITS: UnitConfig[] = [
  { id: 'ap4', slug: 'apartman-4', name: 'Apartman 4', capacity: 5, price: 50 },
  { id: 'ap2', slug: 'apartman-2', name: 'Apartman 2', capacity: 7, price: 40 },
  { id: 'ap1', slug: 'apartman-1', name: 'Apartman 1', capacity: 7, price: 40 },
  { id: 'ap5', slug: 'apartman-5', name: 'Apartman 5', capacity: 4, price: 40 },
  { id: 'studio', slug: 'studio', name: 'Studio', capacity: 3, price: 30 },
];

export const getUnit = (id: string): UnitConfig | undefined =>
  UNITS.find((unit) => unit.id === id);

export const CURRENCY = 'EUR';
export const MAX_NIGHTS = 30;
export const BOOKING_WINDOW_MONTHS = 18;
export const MAX_CLOSURE_NIGHTS = 60;
