process.env.ICAL_SECRET = 'test-secret-that-is-long-enough-for-hmac';

import { buildIcal, icalToken, verifyIcalToken } from './ical';
import type { NightItem } from '../types';

const night = (date: string, refId: string, kind: 'BOOKING' | 'CLOSURE'): NightItem => ({
  date,
  unitId: 'ap4',
  kind,
  refId,
  summary: 'Milan Jovanović',
  createdAt: '2026-11-12T00:00:00.000Z',
});

describe('ical', () => {
  it('creates a deterministic, unit-specific token', () => {
    expect(icalToken('ap4')).toBe(icalToken('ap4'));
    expect(icalToken('ap4')).not.toBe(icalToken('ap5'));
    expect(verifyIcalToken('ap4', icalToken('ap4'))).toBe(true);
    expect(verifyIcalToken('ap4', icalToken('ap5'))).toBe(false);
  });

  it('exports bookings and closures as all-day events', () => {
    const ics = buildIcal('Apartman 4', [
      night('2027-05-10', 'POD-AAAAAA', 'BOOKING'),
      night('2027-05-11', 'POD-AAAAAA', 'BOOKING'),
      night('2027-05-12', 'POD-AAAAAA', 'BOOKING'),
      night('2027-06-05', 'BLK-BBBBBB', 'CLOSURE'),
      night('2027-06-06', 'BLK-BBBBBB', 'CLOSURE'),
    ]);

    expect(ics.startsWith('BEGIN:VCALENDAR\r\n')).toBe(true);
    expect(ics.endsWith('END:VCALENDAR\r\n')).toBe(true);
    expect(ics).toContain('DTSTART;VALUE=DATE:20270510');
    expect(ics).toContain('DTEND;VALUE=DATE:20270513');
    expect(ics).toContain('DTSTART;VALUE=DATE:20270605');
    expect(ics).toContain('DTEND;VALUE=DATE:20270607');
    expect(ics).toContain('UID:POD-AAAAAA@podinario.rs');
    expect(ics).toContain('SUMMARY:Zauzeto');
    expect(ics).toContain('SUMMARY:Zatvoreno');
  });

  it('never leaks guest names into the feed', () => {
    const ics = buildIcal('Apartman 4', [night('2027-05-10', 'POD-AAAAAA', 'BOOKING')]);
    expect(ics).not.toContain('Milan');
    expect(ics).not.toContain('Jovanović');
  });
});
