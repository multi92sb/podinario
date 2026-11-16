import { addDays, isValidDate } from './dates';

export interface IcsEvent {
  uid: string;
  start: string;
  end: string;
  summary: string;
  closed: boolean;
}

const unfold = (raw: string): string[] =>
  raw.replace(/\r\n[ \t]/g, '').replace(/\n[ \t]/g, '').split(/\r?\n/);

const parseDateValue = (value: string): string | undefined => {
  const match = value.match(/(\d{4})(\d{2})(\d{2})/);
  if (!match) return undefined;
  const iso = `${match[1]}-${match[2]}-${match[3]}`;
  return isValidDate(iso) ? iso : undefined;
};

const unescape = (value: string): string =>
  value
    .replace(/\\n/gi, ' ')
    .replace(/\\,/g, ',')
    .replace(/\\;/g, ';')
    .replace(/\\\\/g, '\\')
    .trim();

/**
 * Minimal iCalendar reader for OTA exports. It only needs all-day VEVENT
 * ranges, UID and SUMMARY; recurrence rules are not used by Booking/Airbnb
 * export feeds.
 */
export const parseIcs = (raw: string): IcsEvent[] => {
  const events: IcsEvent[] = [];
  let current: Record<string, string> | null = null;

  for (const line of unfold(raw)) {
    const trimmed = line.trim();
    if (trimmed === 'BEGIN:VEVENT') {
      current = {};
      continue;
    }
    if (trimmed === 'END:VEVENT') {
      if (current) {
        const start = parseDateValue(current.DTSTART ?? '');
        const end = parseDateValue(current.DTEND ?? '') ?? (start ? addDays(start, 1) : undefined);
        if (start && end && end > start) {
          const summary = unescape(current.SUMMARY ?? '');
          events.push({
            uid: unescape(current.UID ?? `${start}-${end}`),
            start,
            end,
            summary,
            closed: /closed|not available|unavailable/i.test(summary),
          });
        }
      }
      current = null;
      continue;
    }
    if (!current) continue;

    const separator = trimmed.indexOf(':');
    if (separator === -1) continue;
    const key = trimmed.slice(0, separator).split(';')[0].toUpperCase();
    const value = trimmed.slice(separator + 1);
    if (!current[key]) current[key] = value;
  }

  return events;
};

/**
 * Stable identity for an imported event. Booking regenerates iCal UIDs on every
 * export, so the ref may only depend on the event content; otherwise every sync
 * deletes and rewrites the whole calendar.
 */
export const otaEventRef = (provider: string, event: IcsEvent): string =>
  `${provider}#${event.closed ? 'closed' : 'reserved'}#${event.start}#${event.end}`;
