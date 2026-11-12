import { bookingRequestSchema, closureSchema } from './validation';

const valid = {
  unitId: 'ap4',
  checkIn: '2026-07-06',
  checkOut: '2026-07-10',
  guests: 4,
  name: 'Milan Jovanović',
  email: 'milan@example.com',
  phone: '+381 64 123 4567',
  message: 'Dolazimo uveče.',
  consent: true,
  website: '',
};

const messages = (result: ReturnType<typeof bookingRequestSchema.safeParse>): string[] =>
  result.success ? [] : result.error.issues.map((issue) => issue.message);

describe('bookingRequestSchema', () => {
  it('accepts a valid family request', () => {
    expect(bookingRequestSchema.safeParse(valid).success).toBe(true);
  });

  it('rejects a check-out before check-in', () => {
    const result = bookingRequestSchema.safeParse({
      ...valid,
      checkOut: '2026-07-05',
    });
    expect(messages(result)).toContain('Datum odlaska mora biti posle datuma dolaska.');
  });

  it('rejects more guests than the unit allows', () => {
    const result = bookingRequestSchema.safeParse({ ...valid, guests: 6 });
    expect(messages(result)).toContain('Apartman 4 prima najviše 5 gostiju.');
  });

  it('rejects an overlong stay', () => {
    const result = bookingRequestSchema.safeParse({ ...valid, checkOut: '2026-09-30' });
    expect(messages(result)).toContain('Najduži boravak je 30 noći.');
  });

  it('rejects a filled honeypot', () => {
    const result = bookingRequestSchema.safeParse({ ...valid, website: 'https://spam.test' });
    expect(result.success).toBe(false);
  });

  it('requires consent', () => {
    const result = bookingRequestSchema.safeParse({ ...valid, consent: false });
    expect(result.success).toBe(false);
  });

  it('rejects an invalid email and phone', () => {
    const result = bookingRequestSchema.safeParse({
      ...valid,
      email: 'not-an-email',
      phone: 'call me',
    });
    expect(result.success).toBe(false);
  });
});

describe('closureSchema', () => {
  it('accepts a closure with a note', () => {
    expect(
      closureSchema.safeParse({
        start: '2026-11-20',
        end: '2026-11-23',
        note: 'Renoviranje kupatila',
      }).success,
    ).toBe(true);
  });

  it('rejects an invalid date', () => {
    expect(
      closureSchema.safeParse({ start: '2026-02-30', end: '2026-03-02' }).success,
    ).toBe(false);
  });
});
