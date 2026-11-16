import { parseIcs, otaEventRef } from './ics';

const sample = [
  'BEGIN:VCALENDAR',
  'VERSION:2.0',
  'BEGIN:VEVENT',
  'DTSTART;VALUE=DATE:20261112',
  'DTEND;VALUE=DATE:20270809',
  'UID:d4ddf80dc2c6f582e0515c3dcf750995@booking.com',
  'SUMMARY:CLOSED - Not available',
  'END:VEVENT',
  'BEGIN:VEVENT',
  'DTSTART;VALUE=DATE:20270809',
  'DTEND;VALUE=DATE:20270812',
  'UID:reservation-1@booking.com',
  'SUMMARY:Reserved',
  'END:VEVENT',
  'END:VCALENDAR',
].join('\r\n');

describe('parseIcs', () => {
  it('reads all-day ranges, UIDs and closed flags', () => {
    const events = parseIcs(sample);
    expect(events).toHaveLength(2);
    expect(events[0]).toMatchObject({
      start: '2026-11-12',
      end: '2027-08-09',
      closed: true,
    });
    expect(events[1]).toMatchObject({
      start: '2027-08-09',
      end: '2027-08-12',
      closed: false,
    });
  });

  it('handles folded lines and folded summaries', () => {
    const folded = [
      'BEGIN:VCALENDAR',
      'BEGIN:VEVENT',
      'DTSTART;VALUE=DATE:20270101',
      'DTEND;VALUE=DATE:20270103',
      'UID:folded@booking.com',
      'SUMMARY:CLOSED - Not',
      ' available',
      'END:VEVENT',
      'END:VCALENDAR',
    ].join('\n');
    const events = parseIcs(folded);
    expect(events).toHaveLength(1);
    expect(events[0].summary).toBe('CLOSED - Notavailable');
    expect(events[0].closed).toBe(true);
  });

  it('ignores malformed events without dates', () => {
    const broken = ['BEGIN:VCALENDAR', 'BEGIN:VEVENT', 'SUMMARY:Nope', 'END:VEVENT', 'END:VCALENDAR'].join('\n');
    expect(parseIcs(broken)).toEqual([]);
  });

  it('builds the same ref for the same event with a new UID', () => {
    const first = parseIcs(
      [
        'BEGIN:VCALENDAR',
        'BEGIN:VEVENT',
        'DTSTART;VALUE=DATE:20270809',
        'DTEND;VALUE=DATE:20270812',
        'UID:aaa@booking.com',
        'SUMMARY:Reserved',
        'END:VEVENT',
        'END:VCALENDAR',
      ].join('\n'),
    )[0];
    const second = parseIcs(
      [
        'BEGIN:VCALENDAR',
        'BEGIN:VEVENT',
        'DTSTART;VALUE=DATE:20270809',
        'DTEND;VALUE=DATE:20270812',
        'UID:bbb@booking.com',
        'SUMMARY:Reserved',
        'END:VEVENT',
        'END:VCALENDAR',
      ].join('\n'),
    )[0];

    expect(first.uid).not.toBe(second.uid);
    expect(otaEventRef('booking.com', first)).toBe(otaEventRef('booking.com', second));
  });

  it('keeps closures and reservations distinct and tracks date changes', () => {
    const base = { uid: 'x', start: '2027-08-09', end: '2027-08-12', summary: '', closed: false };
    expect(otaEventRef('booking.com', { ...base, closed: true })).not.toBe(
      otaEventRef('booking.com', base),
    );
    expect(otaEventRef('booking.com', { ...base, end: '2027-08-13' })).not.toBe(
      otaEventRef('booking.com', base),
    );
    expect(otaEventRef('airbnb', base)).not.toBe(otaEventRef('booking.com', base));
  });
});
