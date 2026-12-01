import {
  classifySource,
  deviceOf,
  isTrackablePath,
  normalizePath,
  unitIdFromPath,
  visitorHash,
} from './analytics';

describe('classifySource', () => {
  it('recognises Google and its country domains', () => {
    expect(classifySource('https://www.google.com/', '')).toBe('google');
    expect(classifySource('https://www.google.rs/search?q=sokobanja', '')).toBe('google');
  });

  it('treats a missing referrer as direct', () => {
    expect(classifySource('', '')).toBe('direct');
  });

  it('does not count internal navigation as an acquisition source', () => {
    expect(classifySource('https://podinario.rs/smestaj/', '')).toBe('internal');
    expect(classifySource('https://www.podinario.rs/', '')).toBe('internal');
  });

  it('lets an explicit UTM override the referrer', () => {
    expect(classifySource('https://podinario.rs/', 'instagram')).toBe('instagram');
    expect(classifySource('https://l.facebook.com/', 'ig')).toBe('instagram');
    expect(classifySource('', 'newsletter')).toBe('other');
  });

  it('keeps OTA portals separate', () => {
    expect(classifySource('https://www.booking.com/hotel/rs/podinario.html', '')).toBe('booking');
    expect(classifySource('https://www.airbnb.com/', '')).toBe('airbnb');
  });
});

describe('deviceOf', () => {
  it('separates phones, tablets and desktops', () => {
    expect(deviceOf('Mozilla/5.0 (iPhone; CPU iPhone OS 17_0 like Mac OS X)')).toBe('mobile');
    expect(deviceOf('Mozilla/5.0 (Linux; Android 13; Pixel 7) Mobile')).toBe('mobile');
    expect(deviceOf('Mozilla/5.0 (iPad; CPU OS 17_0 like Mac OS X)')).toBe('tablet');
    expect(deviceOf('Mozilla/5.0 (Windows NT 10.0; Win64; x64)')).toBe('desktop');
  });
});

describe('path helpers', () => {
  it('strips query and hash and keeps a leading slash', () => {
    expect(normalizePath('/smestaj/apartman-4/?checkIn=2027-07-01#rezervacija')).toBe(
      '/smestaj/apartman-4/',
    );
    expect(normalizePath('smestaj')).toBe('/smestaj');
  });

  it('ignores API and admin traffic but keeps the homepage', () => {
    expect(isTrackablePath('/api/track')).toBe(false);
    expect(isTrackablePath('/admin/')).toBe(false);
    expect(isTrackablePath('/')).toBe(true);
    expect(isTrackablePath('/smestaj/')).toBe(true);
  });

  it('maps unit pages to unit ids', () => {
    expect(unitIdFromPath('/smestaj/apartman-4/')).toBe('ap4');
    expect(unitIdFromPath('/smestaj/studio/')).toBe('studio');
    expect(unitIdFromPath('/sokobanja/')).toBeUndefined();
  });
});

describe('visitorHash', () => {
  it('is stable within a day and changes the next day', () => {
    const first = visitorHash('203.0.113.5', 'Mozilla/5.0', '2026-12-01');
    const second = visitorHash('203.0.113.5', 'Mozilla/5.0', '2026-12-01');
    const nextDay = visitorHash('203.0.113.5', 'Mozilla/5.0', '2026-12-02');
    expect(first).toBe(second);
    expect(first).not.toBe(nextDay);
    expect(first).not.toContain('203.0.113.5');
  });
});
