import { addDays, addMonths, eachNight, todayInBelgrade } from '../lib/dates';
import { parseIcs } from '../lib/ics';
import { OccupancyRepository } from '../db/repositories/occupancyRepository';

const OTA_UNITS = [
  { unitId: 'ap1', env: 'BOOKING_ICAL_AP1' },
  { unitId: 'ap2', env: 'BOOKING_ICAL_AP2' },
  { unitId: 'ap4', env: 'BOOKING_ICAL_AP4' },
  { unitId: 'ap5', env: 'BOOKING_ICAL_AP5' },
  { unitId: 'studio', env: 'BOOKING_ICAL_STUDIO' },
] as const;

export interface OtaSyncResult {
  unitId: string;
  ok: boolean;
  events?: number;
  nights?: number;
  added?: number;
  removed?: number;
  conflicts?: number;
  failed?: number;
  skipped?: number;
  pruned?: number;
  error?: string;
}

const fetchFeed = async (url: string): Promise<string> => {
  const response = await fetch(url, {
    headers: {
      Accept: 'text/calendar',
      'User-Agent': 'PodinarioBooking/1.0 (+https://podinario.rs)',
    },
    signal: AbortSignal.timeout(20_000),
  });
  if (!response.ok) throw new Error(`HTTP ${response.status}`);
  return response.text();
};

/**
 * Pull each Booking.com export feed and mirror it into OTA nights. This is a
 * full replacement of OTA nights, so removed bookings/closures free the dates.
 * Site bookings and owner closures are never touched.
 */
export const syncOtaCalendars = async (): Promise<{
  enabled: boolean;
  results: OtaSyncResult[];
}> => {
  if (process.env.OTA_SYNC_ENABLED !== 'true') {
    return { enabled: false, results: [] };
  }

  const today = todayInBelgrade();
  const from = addDays(today, -30);
  const to = addMonths(today, 36);
  const results: OtaSyncResult[] = [];

  for (const unit of OTA_UNITS) {
    const url = process.env[unit.env];
    if (!url) {
      results.push({ unitId: unit.unitId, ok: false, error: 'missing_feed_url' });
      continue;
    }

    try {
      const raw = await fetchFeed(url);
      const events = parseIcs(raw);
      const desired = new Map<string, { refId: string; summary: string }>();
      let nightCount = 0;

      for (const event of events) {
        // Booking regenerates DTSTART/DTEND-independent UIDs on every export, so
        // the ref has to be derived from the event content to stay stable.
        const refId = `booking.com#${event.closed ? 'closed' : 'reserved'}#${event.start}#${event.end}`;
        const summary = event.closed
          ? 'Booking.com — zatvoreno'
          : 'Booking.com — rezervacija';

        for (const date of eachNight(event.start, event.end)) {
          if (date < from || date > to) continue;
          const current = desired.get(date);
          // A real reservation wins over a generic closure on the same date.
          if (!current || (current.summary.endsWith('zatvoreno') && !event.closed)) {
            desired.set(date, { refId, summary });
          }
          nightCount += 1;
        }
      }

      const applied = await OccupancyRepository.replaceOtaNights(
        unit.unitId,
        desired,
        from,
        to,
      );
      const pruned = await OccupancyRepository.pruneOtaNights(unit.unitId, from);

      results.push({
        unitId: unit.unitId,
        ok: true,
        events: events.length,
        nights: nightCount,
        ...applied,
        pruned,
      });
    } catch (error) {
      console.error('ota_sync_failed', { unitId: unit.unitId, error });
      results.push({
        unitId: unit.unitId,
        ok: false,
        error: error instanceof Error ? error.message : 'unknown_error',
      });
    }
  }

  return { enabled: true, results };
};
