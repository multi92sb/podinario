import {
  addDays,
  addMonths,
  eachNight,
  formatRangeSr,
  isValidDate,
  nightsBetween,
  todayInBelgrade,
} from './dates';

describe('dates', () => {
  it('validates real calendar dates', () => {
    expect(isValidDate('2026-07-15')).toBe(true);
    expect(isValidDate('2028-02-29')).toBe(true);
    expect(isValidDate('2026-02-29')).toBe(false);
    expect(isValidDate('2026-13-01')).toBe(false);
    expect(isValidDate('15.07.2026')).toBe(false);
  });

  it('counts nights with an exclusive check-out day', () => {
    expect(nightsBetween('2026-07-01', '2026-07-05')).toBe(4);
    expect(nightsBetween('2026-07-01', '2026-07-01')).toBe(0);
    expect(nightsBetween('2026-07-05', '2026-07-01')).toBe(-4);
  });

  it('lists occupied nights without the check-out day', () => {
    expect(eachNight('2026-07-30', '2026-08-02')).toEqual([
      '2026-07-30',
      '2026-07-31',
      '2026-08-01',
    ]);
  });

  it('crosses month and year boundaries', () => {
    expect(addDays('2026-12-31', 1)).toBe('2027-01-01');
    expect(addDays('2028-02-28', 1)).toBe('2028-02-29');
  });

  it('adds months without overflowing short months', () => {
    expect(addMonths('2026-01-31', 1)).toBe('2026-02-28');
    expect(addMonths('2028-01-31', 1)).toBe('2028-02-29');
    expect(addMonths('2026-11-12', 18)).toBe('2028-05-12');
  });

  it('formats a Serbian range', () => {
    expect(formatRangeSr('2026-07-06', '2026-07-10')).toContain('2026');
    expect(formatRangeSr('2026-07-06', '2026-07-10')).toContain('–');
  });

  it('returns a Belgrade date string', () => {
    expect(todayInBelgrade(new Date('2026-11-12T23:30:00Z'))).toBe('2026-11-13');
    expect(todayInBelgrade(new Date('2026-11-12T10:00:00Z'))).toBe('2026-11-12');
  });
});
