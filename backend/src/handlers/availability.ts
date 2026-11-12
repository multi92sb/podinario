import type { APIGatewayProxyEventV2, APIGatewayProxyResultV2 } from 'aws-lambda';
import {
  addMonths,
  eachNight,
  isValidDate,
  nightsBetween,
  todayInBelgrade,
} from '../lib/dates';
import { badRequest, json, ok, serverError } from '../lib/response';
import {
  BOOKING_WINDOW_MONTHS,
  CURRENCY,
  MAX_NIGHTS,
  UNITS,
  getUnit,
} from '../lib/units';
import { OccupancyRepository } from '../db/repositories/occupancyRepository';

const MAX_RANGE_DAYS = 600;

/** Availability for one unit, used by the unit page calendar. */
export const getAvailability = async (
  event: APIGatewayProxyEventV2,
): Promise<APIGatewayProxyResultV2> => {
  const unitId = event.queryStringParameters?.unit ?? '';
  const unit = getUnit(unitId);
  if (!unit) return badRequest(event, 'Nepoznat apartman.');

  const today = todayInBelgrade();
  const from = event.queryStringParameters?.from ?? today;
  const to = event.queryStringParameters?.to ?? addMonths(today, BOOKING_WINDOW_MONTHS);

  if (!isValidDate(from) || !isValidDate(to)) {
    return badRequest(event, 'Datumi nisu ispravni.');
  }
  if (nightsBetween(from, to) < 0) {
    return badRequest(event, 'Krajnji datum je pre početnog.');
  }
  if (nightsBetween(from, to) > MAX_RANGE_DAYS) {
    return badRequest(event, 'Opseg je predugačak.');
  }

  try {
    const nights = await OccupancyRepository.listNights(unit.id, from, to);
    return json(
      event,
      200,
      {
        unit: {
          id: unit.id,
          slug: unit.slug,
          name: unit.name,
          capacity: unit.capacity,
          price: unit.price,
        },
        currency: CURRENCY,
        from,
        to,
        blocked: nights.map((night) => night.date).sort(),
        generatedAt: new Date().toISOString(),
      },
      { 'Cache-Control': 'public, max-age=60' },
    );
  } catch (error) {
    console.error('availability_failed', { unitId, from, to, error });
    return serverError(event);
  }
};

/** Home-page search: which units are free for a date range and guest count. */
export const searchAvailability = async (
  event: APIGatewayProxyEventV2,
): Promise<APIGatewayProxyResultV2> => {
  const today = todayInBelgrade();
  const from = event.queryStringParameters?.from ?? '';
  const to = event.queryStringParameters?.to ?? '';
  const guests = Number(event.queryStringParameters?.guests ?? 0);

  if (!isValidDate(from) || !isValidDate(to)) {
    return badRequest(event, 'Izaberite datum dolaska i odlaska.');
  }
  if (from < today) {
    return badRequest(event, 'Datum dolaska je u prošlosti.');
  }
  if (to <= from) {
    return badRequest(event, 'Datum odlaska mora biti posle datuma dolaska.');
  }
  const nightCount = nightsBetween(from, to);
  if (nightCount > MAX_NIGHTS) {
    return badRequest(event, 'Za online zahtev najduži boravak je 30 noći.');
  }
  if (to > addMonths(today, BOOKING_WINDOW_MONTHS)) {
    return badRequest(event, 'Rezervacije primamo najviše 18 meseci unapred.');
  }
  if (!Number.isInteger(guests) || guests < 1 || guests > 10) {
    return badRequest(event, 'Izaberite broj gostiju.');
  }

  const nights = eachNight(from, to);

  try {
    const units = await Promise.all(
      UNITS.map(async (unit) => {
        const conflicts = await OccupancyRepository.findConflicts(unit.id, nights);
        const free = conflicts.length === 0;
        const fitsGuests = unit.capacity >= guests;
        return {
          id: unit.id,
          slug: unit.slug,
          name: unit.name,
          capacity: unit.capacity,
          price: unit.price,
          currency: CURRENCY,
          free,
          fitsGuests,
          available: free && fitsGuests,
          total: nightCount * unit.price,
        };
      }),
    );

    return json(
      event,
      200,
      {
        from,
        to,
        nights: nightCount,
        guests,
        units: units.sort((a, b) => {
          if (a.available !== b.available) return a.available ? -1 : 1;
          return a.price - b.price;
        }),
        generatedAt: new Date().toISOString(),
      },
      { 'Cache-Control': 'public, max-age=60' },
    );
  } catch (error) {
    console.error('availability_search_failed', { from, to, guests, error });
    return serverError(event);
  }
};

export const health = async (
  event: APIGatewayProxyEventV2,
): Promise<APIGatewayProxyResultV2> =>
  ok(event, { ok: true, time: new Date().toISOString() });
