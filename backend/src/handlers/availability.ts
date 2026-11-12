import type { APIGatewayProxyEventV2, APIGatewayProxyResultV2 } from 'aws-lambda';
import {
  addMonths,
  isValidDate,
  nightsBetween,
  todayInBelgrade,
} from '../lib/dates';
import { badRequest, json, ok, serverError } from '../lib/response';
import { CURRENCY, BOOKING_WINDOW_MONTHS, getUnit } from '../lib/units';
import { OccupancyRepository } from '../db/repositories/occupancyRepository';

const MAX_RANGE_DAYS = 600;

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

export const health = async (
  event: APIGatewayProxyEventV2,
): Promise<APIGatewayProxyResultV2> =>
  ok(event, { ok: true, time: new Date().toISOString() });
