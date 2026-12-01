import type { APIGatewayProxyEventV2, APIGatewayProxyResultV2 } from 'aws-lambda';
import {
  badRequest,
  conflict,
  notFound,
  ok,
  serverError,
} from '../lib/response';
import { declineSchema, issueMessages } from '../lib/validation';
import { BookingRepository } from '../db/repositories/bookingRepository';
import { OccupancyRepository } from '../db/repositories/occupancyRepository';
import { recordAudit } from '../db/repositories/auditRepository';
import { recordServerEvent } from '../db/repositories/analyticsRepository';
import {
  sendGuestCancelled,
  sendGuestConfirmed,
  sendGuestDeclined,
} from '../lib/email';
import { todayInBelgrade } from '../lib/dates';
import type { BookingStatus } from '../types';
import { adminEmail, isTransactionConflict, parseJsonBody } from './shared';

const STATUSES: BookingStatus[] = ['PENDING', 'CONFIRMED', 'DECLINED', 'CANCELLED'];

export const listBookings = async (
  event: APIGatewayProxyEventV2,
): Promise<APIGatewayProxyResultV2> => {
  const requested = event.queryStringParameters?.status?.toUpperCase();
  const status = requested && STATUSES.includes(requested as BookingStatus)
    ? (requested as BookingStatus)
    : undefined;

  try {
    const bookings = await BookingRepository.listRecent(status);
    return ok(event, { bookings });
  } catch (error) {
    console.error('list_bookings_failed', { error });
    return serverError(event);
  }
};

export const getBookingById = async (
  event: APIGatewayProxyEventV2,
): Promise<APIGatewayProxyResultV2> => {
  const id = event.pathParameters?.id;
  if (!id) return badRequest(event, 'Nedostaje referenca.');

  try {
    const booking = await BookingRepository.getById(id);
    if (!booking) return notFound(event, 'Rezervacija nije pronađena.');
    return ok(event, { booking });
  } catch (error) {
    console.error('get_booking_failed', { id, error });
    return serverError(event);
  }
};

export const approveBooking = async (
  event: APIGatewayProxyEventV2,
): Promise<APIGatewayProxyResultV2> => {
  const id = event.pathParameters?.id;
  const actor = adminEmail(event) ?? 'admin';
  if (!id) return badRequest(event, 'Nedostaje referenca.');

  try {
    const booking = await BookingRepository.getById(id);
    if (!booking) return notFound(event, 'Rezervacija nije pronađena.');
    if (booking.status !== 'PENDING') {
      return conflict(event, 'Samo zahtevi na čekanju mogu da se potvrde.');
    }
    if (booking.checkOut < todayInBelgrade()) {
      return conflict(event, 'Termin je već prošao.');
    }

    const conflicts = await OccupancyRepository.findConflicts(booking.unitId, booking.nights);
    if (conflicts.length > 0) {
      return conflict(
        event,
        `Neki datumi su u međuvremenu zauzeti: ${conflicts.join(', ')}.`,
      );
    }

    let confirmed;
    try {
      confirmed = await BookingRepository.approve(booking);
    } catch (error) {
      if (isTransactionConflict(error)) {
        return conflict(event, 'Neki datumi su u međuvremenu zauzeti. Osvežite kalendar.');
      }
      throw error;
    }

    await sendGuestConfirmed(confirmed);
    await recordServerEvent('booking_confirmed', confirmed.unitId).catch((error) => {
      console.error('analytics_event_failed', { event: 'booking_confirmed', error });
    });
    await recordAudit({
      actor,
      action: 'BOOKING_CONFIRMED',
      entityId: confirmed.id,
      details: { unitId: confirmed.unitId, nights: confirmed.nights },
    });

    return ok(event, { booking: confirmed });
  } catch (error) {
    console.error('approve_booking_failed', { id, error });
    return serverError(event);
  }
};

export const declineBooking = async (
  event: APIGatewayProxyEventV2,
): Promise<APIGatewayProxyResultV2> => {
  const id = event.pathParameters?.id;
  const actor = adminEmail(event) ?? 'admin';
  if (!id) return badRequest(event, 'Nedostaje referenca.');

  const body = parseJsonBody(event);
  if (body === null) return badRequest(event, 'Neispravan zahtev.');
  const parsed = declineSchema.safeParse(body);
  if (!parsed.success) {
    return badRequest(event, 'Proverite napomenu.', issueMessages(parsed.error));
  }

  try {
    const booking = await BookingRepository.getById(id);
    if (!booking) return notFound(event, 'Rezervacija nije pronađena.');
    if (booking.status !== 'PENDING') {
      return conflict(event, 'Samo zahtevi na čekanju mogu da se odbiju.');
    }

    const declined = await BookingRepository.updateStatus(id, 'DECLINED', {
      declinedAt: new Date().toISOString(),
      declineReason: parsed.data.reason,
    });

    await sendGuestDeclined(declined, parsed.data.reason);
    await recordAudit({
      actor,
      action: 'BOOKING_DECLINED',
      entityId: id,
      details: { reason: parsed.data.reason },
    });

    return ok(event, { booking: declined });
  } catch (error) {
    console.error('decline_booking_failed', { id, error });
    return serverError(event);
  }
};

export const cancelBooking = async (
  event: APIGatewayProxyEventV2,
): Promise<APIGatewayProxyResultV2> => {
  const id = event.pathParameters?.id;
  const actor = adminEmail(event) ?? 'admin';
  if (!id) return badRequest(event, 'Nedostaje referenca.');

  try {
    const booking = await BookingRepository.getById(id);
    if (!booking) return notFound(event, 'Rezervacija nije pronađena.');
    if (booking.status !== 'CONFIRMED') {
      return conflict(event, 'Samo potvrđene rezervacije mogu da se otkažu.');
    }

    let cancelled;
    try {
      cancelled = await BookingRepository.cancel(booking);
    } catch (error) {
      if (isTransactionConflict(error)) {
        return conflict(event, 'Rezervacija je u međuvremenu izmenjena. Osvežite stranicu.');
      }
      throw error;
    }

    await sendGuestCancelled(cancelled);
    await recordAudit({
      actor,
      action: 'BOOKING_CANCELLED',
      entityId: id,
      details: { unitId: booking.unitId, nights: booking.nights },
    });

    return ok(event, { booking: cancelled });
  } catch (error) {
    console.error('cancel_booking_failed', { id, error });
    return serverError(event);
  }
};
