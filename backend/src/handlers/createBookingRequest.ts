import type { APIGatewayProxyEventV2, APIGatewayProxyResultV2 } from 'aws-lambda';
import { addMonths, eachNight, nightsBetween, todayInBelgrade } from '../lib/dates';
import { badRequest, conflict, created, serverError, tooManyRequests } from '../lib/response';
import { BOOKING_WINDOW_MONTHS, CURRENCY, getUnit } from '../lib/units';
import { bookingRequestSchema, issueMessages } from '../lib/validation';
import { BookingRepository } from '../db/repositories/bookingRepository';
import { OccupancyRepository } from '../db/repositories/occupancyRepository';
import { consumeRateLimit } from '../db/repositories/rateLimitRepository';
import { recordAudit } from '../db/repositories/auditRepository';
import { recordServerEvent } from '../db/repositories/analyticsRepository';
import { sendGuestRequestReceived, sendOwnerNewRequest } from '../lib/email';
import type { Booking } from '../types';
import { createBookingId, isTransactionConflict, parseJsonBody, sourceIp } from './shared';

export const createBookingRequest = async (
  event: APIGatewayProxyEventV2,
): Promise<APIGatewayProxyResultV2> => {
  const ip = sourceIp(event);
  const allowed = await consumeRateLimit(`booking:${ip}`, 10, 60 * 60);
  if (!allowed) {
    return tooManyRequests(
      event,
      'Primili smo više zahteva sa ove adrese. Pokušajte ponovo za sat vremena ili nas pozovite.',
    );
  }

  const body = parseJsonBody(event);
  if (body === null) return badRequest(event, 'Neispravan zahtev.');

  const parsed = bookingRequestSchema.safeParse(body);
  if (!parsed.success) {
    return badRequest(event, 'Proverite unete podatke.', issueMessages(parsed.error));
  }

  const input = parsed.data;
  const unit = getUnit(input.unitId);
  if (!unit) return badRequest(event, 'Nepoznat apartman.');

  const today = todayInBelgrade();
  if (input.checkIn < today) {
    return badRequest(event, 'Datum dolaska je u prošlosti.', {
      checkIn: 'Izaberite današnji ili budući datum.',
    });
  }
  if (input.checkOut > addMonths(today, BOOKING_WINDOW_MONTHS)) {
    return badRequest(event, 'Rezervacije primamo najviše 18 meseci unapred.', {
      checkOut: 'Izaberite datum u narednih 18 meseci.',
    });
  }

  const nights = eachNight(input.checkIn, input.checkOut);
  const nightsCount = nightsBetween(input.checkIn, input.checkOut);

  try {
    const conflicts = await OccupancyRepository.findConflicts(unit.id, nights);
    if (conflicts.length > 0) {
      return conflict(
        event,
        'Neki od izabranih datuma više nisu slobodni. Izaberite drugi period.',
      );
    }

    const now = new Date().toISOString();
    const booking: Booking = {
      id: createBookingId(),
      unitId: unit.id,
      unitName: unit.name,
      checkIn: input.checkIn,
      checkOut: input.checkOut,
      nights,
      nightsCount,
      guests: input.guests,
      name: input.name,
      email: input.email,
      phone: input.phone,
      message: input.message,
      status: 'PENDING',
      total: nightsCount * unit.price,
      currency: CURRENCY,
      source: 'website',
      createdAt: now,
      updatedAt: now,
    };

    let saved = false;
    for (let attempt = 0; attempt < 3 && !saved; attempt += 1) {
      try {
        await BookingRepository.create(booking);
        saved = true;
      } catch (error) {
        if (!isTransactionConflict(error)) throw error;
        booking.id = createBookingId();
      }
    }
    if (!saved) return serverError(event, 'Nismo uspeli da sačuvamo zahtev. Pokušajte ponovo.');

    await Promise.all([sendOwnerNewRequest(booking), sendGuestRequestReceived(booking)]);
    await recordServerEvent('request_sent', unit.id).catch((error) => {
      console.error('analytics_event_failed', { event: 'request_sent', error });
    });
    await recordAudit({
      actor: 'guest',
      action: 'BOOKING_REQUEST_CREATED',
      entityId: booking.id,
      details: { unitId: unit.id, checkIn: booking.checkIn, checkOut: booking.checkOut },
    });

    return created(event, {
      id: booking.id,
      status: booking.status,
      checkIn: booking.checkIn,
      checkOut: booking.checkOut,
      nights: booking.nightsCount,
      total: booking.total,
      currency: booking.currency,
    });
  } catch (error) {
    console.error('booking_request_failed', { unitId: unit.id, error });
    return serverError(event);
  }
};
