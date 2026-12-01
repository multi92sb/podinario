import type { APIGatewayProxyEventV2, APIGatewayProxyResultV2 } from 'aws-lambda';
import { forbidden, notFound, serverError } from '../lib/response';
import { isOriginAllowed } from '../lib/response';
import { getAvailability, health, searchAvailability } from './availability';
import { createBookingRequest } from './createBookingRequest';
import { adminLogin, adminLogout, adminSession } from './adminAuth';
import {
  approveBooking,
  cancelBooking,
  declineBooking,
  getBookingById,
  listBookings,
} from './adminBookings';
import {
  createClosure,
  deleteClosure,
  getUnitCalendar,
  listClosures,
} from './adminCalendar';
import { getIcal, getIcalUrl } from './ical';
import { syncOtaNow } from './adminOta';
import { track } from './track';
import { getAnalytics } from './adminAnalytics';

const routeKey = (event: APIGatewayProxyEventV2): string =>
  event.routeKey ?? `${event.requestContext.http.method} ${event.rawPath}`;

export const handler = async (
  event: APIGatewayProxyEventV2,
): Promise<APIGatewayProxyResultV2> => {
  const route = routeKey(event);

  if (route.startsWith('POST /api/admin') || route.startsWith('DELETE /api/admin')) {
    if (!isOriginAllowed(event)) return forbidden(event, 'Neispravan izvor zahteva.');
  }

  try {
    switch (route) {
      case 'GET /api/health':
        return await health(event);
      case 'GET /api/availability':
        return await getAvailability(event);
      case 'GET /api/availability/all':
        return await searchAvailability(event);
      case 'POST /api/booking-requests':
        return await createBookingRequest(event);
      case 'POST /api/track':
        return await track(event);
      case 'GET /api/ical/{unitId}/{file}':
        return await getIcal(event);

      case 'POST /api/admin/login':
        return await adminLogin(event);
      case 'POST /api/admin/logout':
        return await adminLogout(event);
      case 'GET /api/admin/session':
        return await adminSession(event);

      case 'GET /api/admin/bookings':
        return await listBookings(event);
      case 'GET /api/admin/bookings/{id}':
        return await getBookingById(event);
      case 'POST /api/admin/bookings/{id}/approve':
        return await approveBooking(event);
      case 'POST /api/admin/bookings/{id}/decline':
        return await declineBooking(event);
      case 'POST /api/admin/bookings/{id}/cancel':
        return await cancelBooking(event);

      case 'GET /api/admin/units/{unitId}/calendar':
        return await getUnitCalendar(event);
      case 'GET /api/admin/units/{unitId}/closures':
        return await listClosures(event);
      case 'GET /api/admin/units/{unitId}/ical':
        return await getIcalUrl(event);
      case 'POST /api/admin/ota/sync':
        return await syncOtaNow(event);
      case 'GET /api/admin/analytics':
        return await getAnalytics(event);
      case 'POST /api/admin/units/{unitId}/closures':
        return await createClosure(event);
      case 'DELETE /api/admin/units/{unitId}/closures/{id}':
        return await deleteClosure(event);

      default:
        return notFound(event, `Nepoznata ruta: ${route}`);
    }
  } catch (error) {
    console.error('unhandled_route_error', { route, error });
    return serverError(event);
  }
};
