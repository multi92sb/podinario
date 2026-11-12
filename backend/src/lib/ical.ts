import { createHmac, timingSafeEqual } from 'node:crypto';
import { addDays } from './dates';
import type { NightItem } from '../types';

const secret = (): string => {
  const value = process.env.ICAL_SECRET ?? process.env.JWT_SECRET;
  if (!value) throw new Error('ICAL_SECRET is not set');
  return value;
};

/** Deterministic, unguessable feed token for one unit. */
export const icalToken = (unitId: string): string =>
  createHmac('sha256', secret()).update(`ical:${unitId}`).digest('base64url').slice(0, 32);

export const verifyIcalToken = (unitId: string, token: string): boolean => {
  const expected = icalToken(unitId);
  if (token.length !== expected.length) return false;
  try {
    return timingSafeEqual(Buffer.from(token), Buffer.from(expected));
  } catch {
    return false;
  }
};

const escapeText = (value: string): string =>
  value
    .replace(/\\/g, '\\\\')
    .replace(/;/g, '\\;')
    .replace(/,/g, '\\,')
    .replace(/\r?\n/g, '\\n');

const stamp = (date = new Date()): string => date.toISOString().replace(/[-:]/g, '').split('.')[0] + 'Z';

const compactDate = (iso: string): string => iso.replace(/-/g, '');

interface EventGroup {
  refId: string;
  kind: NightItem['kind'];
  dates: string[];
}

const groupNights = (nights: NightItem[]): EventGroup[] => {
  const groups = new Map<string, EventGroup>();
  for (const night of nights) {
    const existing = groups.get(night.refId);
    if (existing) existing.dates.push(night.date);
    else groups.set(night.refId, { refId: night.refId, kind: night.kind, dates: [night.date] });
  }
  return [...groups.values()].sort((a, b) => a.dates[0].localeCompare(b.dates[0]));
};

/**
 * Read-only feed for OTA calendars. It contains only blocked date ranges, never
 * guest names or contact details.
 */
export const buildIcal = (unitName: string, nights: NightItem[]): string => {
  const now = stamp();
  const lines: string[] = [
    'BEGIN:VCALENDAR',
    'VERSION:2.0',
    'PRODID:-//Podinario//Booking//SR',
    'CALSCALE:GREGORIAN',
    'METHOD:PUBLISH',
    `X-WR-CALNAME:${escapeText(`Podinario — ${unitName}`)}`,
    'X-WR-TIMEZONE:Europe/Belgrade',
  ];

  for (const group of groupNights(nights)) {
    const dates = [...group.dates].sort();
    const start = dates[0];
    const end = addDays(dates[dates.length - 1], 1);
    lines.push(
      'BEGIN:VEVENT',
      `UID:${group.refId}@podinario.rs`,
      `DTSTAMP:${now}`,
      `DTSTART;VALUE=DATE:${compactDate(start)}`,
      `DTEND;VALUE=DATE:${compactDate(end)}`,
      `SUMMARY:${escapeText(group.kind === 'BOOKING' ? 'Zauzeto' : 'Zatvoreno')}`,
      'TRANSP:OPAQUE',
      'END:VEVENT',
    );
  }

  lines.push('END:VCALENDAR');
  return `${lines.join('\r\n')}\r\n`;
};
