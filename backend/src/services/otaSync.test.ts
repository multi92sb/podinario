import { syncOtaCalendars } from './otaSync';

const ORIGINAL_ENV = { ...process.env };

const feedUrls = {
  BOOKING_ICAL_AP1: 'https://example.test/ap1.ics',
  BOOKING_ICAL_AP2: 'https://example.test/ap2.ics',
  BOOKING_ICAL_AP4: 'https://example.test/ap4.ics',
  BOOKING_ICAL_AP5: 'https://example.test/ap5.ics',
  BOOKING_ICAL_STUDIO: 'https://example.test/studio.ics',
};

const respond = (body: string, status = 200) =>
  jest
    .spyOn(global, 'fetch')
    .mockImplementation(() =>
      Promise.resolve(new Response(body, { status, headers: { 'content-type': 'text/calendar' } })),
    );

describe('syncOtaCalendars feed guards', () => {
  beforeEach(() => {
    process.env = { ...ORIGINAL_ENV, OTA_SYNC_ENABLED: 'true', ...feedUrls };
    jest.spyOn(console, 'error').mockImplementation(() => {});
  });

  afterEach(() => {
    jest.restoreAllMocks();
    process.env = { ...ORIGINAL_ENV };
  });

  it('rejects an HTML page served with 200 instead of wiping the calendar', async () => {
    respond('<!doctype html><html><body>Maintenance</body></html>');

    const result = await syncOtaCalendars();

    expect(result.results).toHaveLength(5);
    for (const unit of result.results) {
      expect(unit).toMatchObject({ ok: false, error: 'not_ical' });
    }
  });

  it('rejects a truncated calendar body', async () => {
    respond('BEGIN:VCALENDAR\r\nBEGIN:VEVENT\r\nDTSTART;VALUE=DATE:20270809');

    const result = await syncOtaCalendars();
    expect(result.results.every((unit) => unit.error === 'not_ical')).toBe(true);
  });

  it('rejects an empty calendar so unavailable dates are not published', async () => {
    respond('BEGIN:VCALENDAR\r\nVERSION:2.0\r\nEND:VCALENDAR');

    const result = await syncOtaCalendars();
    expect(result.results.every((unit) => unit.error === 'empty_calendar')).toBe(true);
  });

  it('does nothing when the import is disabled', async () => {
    process.env.OTA_SYNC_ENABLED = 'false';
    const fetchSpy = respond('BEGIN:VCALENDAR\r\nEND:VCALENDAR');

    const result = await syncOtaCalendars();

    expect(result).toEqual({ enabled: false, results: [] });
    expect(fetchSpy).not.toHaveBeenCalled();
  });
});
