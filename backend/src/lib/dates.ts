const DAY_MS = 24 * 60 * 60 * 1000;
const DATE_PATTERN = /^(\d{4})-(\d{2})-(\d{2})$/;
const BELGRADE = 'Europe/Belgrade';

export const isValidDate = (value: string): boolean => {
  const match = DATE_PATTERN.exec(value);
  if (!match) return false;
  const year = Number(match[1]);
  const month = Number(match[2]);
  const day = Number(match[3]);
  const date = new Date(Date.UTC(year, month - 1, day));
  return (
    date.getUTCFullYear() === year &&
    date.getUTCMonth() === month - 1 &&
    date.getUTCDate() === day
  );
};

export const parseDate = (value: string): Date => {
  if (!isValidDate(value)) throw new Error(`Invalid date: ${value}`);
  const [year, month, day] = value.split('-').map(Number);
  return new Date(Date.UTC(year, month - 1, day));
};

export const toDateString = (date: Date): string => date.toISOString().slice(0, 10);

export const addDays = (value: string, days: number): string => {
  const date = parseDate(value);
  return toDateString(new Date(date.getTime() + days * DAY_MS));
};

/** Adds whole months without the end-of-month overflow (31 Jan + 1 month = 28/29 Feb). */
export const addMonths = (value: string, months: number): string => {
  const date = parseDate(value);
  const day = date.getUTCDate();
  date.setUTCDate(1);
  date.setUTCMonth(date.getUTCMonth() + months);
  const lastDay = new Date(Date.UTC(date.getUTCFullYear(), date.getUTCMonth() + 1, 0)).getUTCDate();
  date.setUTCDate(Math.min(day, lastDay));
  return toDateString(date);
};

/** Number of nights: check-out day is not occupied. */
export const nightsBetween = (checkIn: string, checkOut: string): number => {
  const diff = parseDate(checkOut).getTime() - parseDate(checkIn).getTime();
  return Math.round(diff / DAY_MS);
};

/** Occupied nights, excluding the check-out date. */
export const eachNight = (checkIn: string, checkOut: string): string[] => {
  const count = nightsBetween(checkIn, checkOut);
  if (count < 0) return [];
  const nights: string[] = [];
  for (let index = 0; index < count; index += 1) nights.push(addDays(checkIn, index));
  return nights;
};

export const todayInBelgrade = (now = new Date()): string =>
  new Intl.DateTimeFormat('en-CA', {
    timeZone: BELGRADE,
    year: 'numeric',
    month: '2-digit',
    day: '2-digit',
  }).format(now);

export const formatDateSr = (value: string): string => {
  const date = parseDate(value);
  const midday = new Date(date.getTime() + 12 * 60 * 60 * 1000);
  return new Intl.DateTimeFormat('sr-Latn-RS', {
    timeZone: 'UTC',
    day: 'numeric',
    month: 'long',
    year: 'numeric',
  }).format(midday);
};

export const formatDateShortSr = (value: string): string => {
  const date = parseDate(value);
  const midday = new Date(date.getTime() + 12 * 60 * 60 * 1000);
  return new Intl.DateTimeFormat('sr-Latn-RS', {
    timeZone: 'UTC',
    day: 'numeric',
    month: 'numeric',
    year: 'numeric',
  }).format(midday);
};

export const formatRangeSr = (checkIn: string, checkOut: string): string =>
  `${formatDateSr(checkIn)} – ${formatDateSr(checkOut)}`;

export const isWithinWindow = (value: string, today: string, months: number): boolean => {
  const latest = addMonths(today, months);
  return value >= today && value <= latest;
};
