import type { APIGatewayProxyEventV2, APIGatewayProxyResultV2 } from 'aws-lambda';
import { addMonths, todayInBelgrade } from '../lib/dates';
import { badRequest, notFound, ok, serverError, text } from '../lib/response';
import { getUnit } from '../lib/units';
import { buildIcal, icalToken, verifyIcalToken } from '../lib/ical';
import { OccupancyRepository } from '../db/repositories/occupancyRepository';

export const getIcal = async (
  event: APIGatewayProxyEventV2,
): Promise<APIGatewayProxyResultV2> => {
  const unitId = event.pathParameters?.unitId ?? '';
  const file = event.pathParameters?.file ?? '';
  const unit = getUnit(unitId);
  if (!unit) return notFound(event, 'Nepoznat apartman.');
  if (!file.endsWith('.ics')) return notFound(event, 'Nije pronađeno.');

  const token = file.slice(0, -4);
  if (!verifyIcalToken(unitId, token)) return notFound(event, 'Nije pronađeno.');

  try {
    const today = todayInBelgrade();
    const from = addMonths(today, -12);
    const to = addMonths(today, 24);
    const nights = (await OccupancyRepository.listNights(unitId, from, to)).filter(
      // Do not send Booking's own imported blocks back to Booking.
      (night) => night.kind !== 'OTA',
    );

    return text(event, 200, buildIcal(unit.name, nights), 'text/calendar', {
      'Cache-Control': 'public, max-age=300',
      'Content-Disposition': `inline; filename="podinario-${unit.slug}.ics"`,
    });
  } catch (error) {
    console.error('ical_export_failed', { unitId, error });
    return serverError(event);
  }
};

export const getIcalUrl = async (
  event: APIGatewayProxyEventV2,
): Promise<APIGatewayProxyResultV2> => {
  const unitId = event.pathParameters?.unitId ?? '';
  if (!getUnit(unitId)) return badRequest(event, 'Nepoznat apartman.');

  const siteUrl = (process.env.SITE_URL ?? 'https://podinario.rs').replace(/\/$/, '');
  return ok(event, {
    url: `${siteUrl}/api/ical/${unitId}/${icalToken(unitId)}.ics`,
  });
};
