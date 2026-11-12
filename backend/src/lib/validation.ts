import { z } from 'zod';
import { MAX_NIGHTS, UNITS } from './units';
import { isValidDate, nightsBetween } from './dates';

const unitIds = UNITS.map((unit) => unit.id) as [string, ...string[]];

const dateField = (label: string) =>
  z
    .string({ required_error: `${label} je obavezan.` })
    .trim()
    .refine(isValidDate, `${label} nije ispravan datum.`);

export const bookingRequestSchema = z
  .object({
    unitId: z.enum(unitIds, { errorMap: () => ({ message: 'Izaberite apartman.' }) }),
    checkIn: dateField('Datum dolaska'),
    checkOut: dateField('Datum odlaska'),
    guests: z.coerce
      .number({ invalid_type_error: 'Broj gostiju nije ispravan.' })
      .int('Broj gostiju mora biti ceo broj.')
      .min(1, 'Najmanje jedan gost.')
      .max(10, 'Najviše deset gostiju.'),
    name: z
      .string({ required_error: 'Ime je obavezno.' })
      .trim()
      .min(2, 'Unesite ime i prezime.')
      .max(80, 'Ime je predugo.'),
    email: z
      .string({ required_error: 'Email je obavezan.' })
      .trim()
      .email('Email adresa nije ispravna.')
      .max(120, 'Email je predugačak.'),
    phone: z
      .string({ required_error: 'Telefon je obavezan.' })
      .trim()
      .min(6, 'Unesite broj telefona.')
      .max(30, 'Broj telefona je predugačak.')
      .regex(/^[+0-9()\s./-]+$/, 'Broj telefona sadrži nedozvoljene znakove.'),
    message: z.string().trim().max(1500, 'Poruka je predugačka.').optional().default(''),
    consent: z.literal(true, {
      errorMap: () => ({ message: 'Potrebna je saglasnost za obradu podataka.' }),
    }),
    // Hidden field; real guests never fill it.
    website: z.string().max(0, 'Neispravan zahtev.').optional().default(''),
  })
  .superRefine((data, ctx) => {
    const nights = nightsBetween(data.checkIn, data.checkOut);
    if (nights <= 0) {
      ctx.addIssue({
        code: z.ZodIssueCode.custom,
        path: ['checkOut'],
        message: 'Datum odlaska mora biti posle datuma dolaska.',
      });
    } else if (nights > MAX_NIGHTS) {
      ctx.addIssue({
        code: z.ZodIssueCode.custom,
        path: ['checkOut'],
        message: `Najduži boravak je ${MAX_NIGHTS} noći.`,
      });
    }

    const unit = UNITS.find((candidate) => candidate.id === data.unitId);
    if (unit && data.guests > unit.capacity) {
      ctx.addIssue({
        code: z.ZodIssueCode.custom,
        path: ['guests'],
        message: `${unit.name} prima najviše ${unit.capacity} gostiju.`,
      });
    }
  });

export type BookingRequestInput = z.infer<typeof bookingRequestSchema>;

export const closureSchema = z.object({
  start: dateField('Početak'),
  end: dateField('Kraj'),
  note: z.string().trim().max(200, 'Napomena je predugačka.').optional().default(''),
});

export const adminLoginSchema = z.object({
  email: z.string().trim().email('Email nije ispravan.'),
  password: z.string().min(8, 'Lozinka je obavezna.').max(200),
});

export const declineSchema = z.object({
  reason: z.string().trim().max(500).optional().default(''),
});

export const issueMessages = (error: z.ZodError): Record<string, string> => {
  const result: Record<string, string> = {};
  for (const issue of error.issues) {
    const key = issue.path.join('.') || 'form';
    if (!result[key]) result[key] = issue.message;
  }
  return result;
};
