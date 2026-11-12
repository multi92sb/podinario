import { randomBytes } from 'node:crypto';
import type { APIGatewayProxyEventV2, APIGatewayProxyResultV2 } from 'aws-lambda';
import {
  addMonths,
  eachNight,
  isValidDate,
  nightsBetween,
  todayInBelgrade,
} from '../lib/dates';
import {
  badRequest,
  conflict,
  created,
  notFound,
  ok,
  serverError,
} from '../lib/response';
import { MAX_CLOSURE_NIGHTS, getUnit } from '../lib/units';
import { closureSchema, issueMessages } from '../lib/validation';
import { OccupancyRepository } from '../db/repositories/occupancyRepository';
import { recordAudit } from '../db/repositories/auditRepository';
import type { Closure } from '../types';
import { adminEmail, parseJsonBody } from './shared';

const closureId = (): string => `BLK-${randomBytes(3).toString('hex').toUpperCase()}`;

export const getUnitCalendar = async (
  event: APIGatewayProxyEventV2,
): Promise<APIGatewayProxyResultV2> => {
  const unitId = event.pathParameters?.unitId ?? '';
  const unit = getUnit(unitId);
  if (!unit) return badRequest(event, 'Nepoznat apartman.');

  const today = todayInBelgrade();
  const from = event.queryStringParameters?.from ?? today;
  const to = event.queryStringParameters?.to ?? addMonths(today, 12);
  if (!isValidDate(from) || !isValidDate(to) || nightsBetween(from, to) < 0) {
    return badRequest(event, 'Datumi nisu ispravni.');
  }

  try {
    const [nights, closures] = await Promise.all([
      OccupancyRepository.listNights(unitId, from, to),
      OccupancyRepository.listClosures(unitId),
    ]);

    return ok(event, {
      unit,
      from,
      to,
      nights: nights.sort((a, b) => a.date.localeCompare(b.date)),
      closures: closures
        .filter((closure) => closure.end >= from && closure.start <= to)
        .sort((a, b) => a.start.localeCompare(b.start)),
    });
  } catch (error) {
    console.error('unit_calendar_failed', { unitId, error });
    return serverError(event);
  }
};

export const listClosures = async (
  event: APIGatewayProxyEventV2,
): Promise<APIGatewayProxyResultV2> => {
  const unitId = event.pathParameters?.unitId ?? '';
  if (!getUnit(unitId)) return badRequest(event, 'Nepoznat apartman.');

  try {
    const closures = await OccupancyRepository.listClosures(unitId);
    return ok(event, { closures: closures.sort((a, b) => a.start.localeCompare(b.start)) });
  } catch (error) {
    console.error('list_closures_failed', { unitId, error });
    return serverError(event);
  }
};

export const createClosure = async (
  event: APIGatewayProxyEventV2,
): Promise<APIGatewayProxyResultV2> => {
  const unitId = event.pathParameters?.unitId ?? '';
  const unit = getUnit(unitId);
  const actor = adminEmail(event) ?? 'admin';
  if (!unit) return badRequest(event, 'Nepoznat apartman.');

  const body = parseJsonBody(event);
  if (body === null) return badRequest(event, 'Neispravan zahtev.');
  const parsed = closureSchema.safeParse(body);
  if (!parsed.success) {
    return badRequest(event, 'Proverite datume.', issueMessages(parsed.error));
  }

  const { start, end, note } = parsed.data;
  const nights = eachNight(start, end);
  if (nights.length === 0) {
    return badRequest(event, 'Datum kraja mora biti posle datuma početka.', {
      end: 'Izaberite najmanje jednu noć.',
    });
  }
  if (nights.length > MAX_CLOSURE_NIGHTS) {
    return badRequest(event, `Najviše ${MAX_CLOSURE_NIGHTS} noći u jednom zatvaranju.`);
  }

  try {
    const conflicts = await OccupancyRepository.findConflicts(unitId, nights);
    if (conflicts.length > 0) {
      return conflict(
        event,
        `Neki datumi su već zauzeti ili zatvoreni: ${conflicts.join(', ')}.`,
      );
    }

    const closure: Closure = {
      id: closureId(),
      unitId,
      start,
      end,
      note: note || 'Zatvoreno',
      nights,
      createdAt: new Date().toISOString(),
    };

    await OccupancyRepository.createClosure(closure);
    await recordAudit({
      actor,
      action: 'CLOSURE_CREATED',
      entityId: closure.id,
      details: { unitId, start, end, note },
    });

    return created(event, { closure });
  } catch (error) {
    console.error('create_closure_failed', { unitId, error });
    if ((error as { name?: string }).name === 'TransactionCanceledException') {
      return conflict(event, 'Neki datumi su u međuvremenu zauzeti. Osvežite kalendar.');
    }
    return serverError(event);
  }
};

export const deleteClosure = async (
  event: APIGatewayProxyEventV2,
): Promise<APIGatewayProxyResultV2> => {
  const unitId = event.pathParameters?.unitId ?? '';
  const id = event.pathParameters?.id ?? '';
  const actor = adminEmail(event) ?? 'admin';
  if (!getUnit(unitId)) return badRequest(event, 'Nepoznat apartman.');

  try {
    const closure = await OccupancyRepository.getClosure(unitId, id);
    if (!closure) return notFound(event, 'Zatvaranje nije pronađeno.');

    await OccupancyRepository.deleteClosure(closure);
    await recordAudit({
      actor,
      action: 'CLOSURE_DELETED',
      entityId: id,
      details: { unitId, start: closure.start, end: closure.end },
    });

    return ok(event, { ok: true });
  } catch (error) {
    console.error('delete_closure_failed', { unitId, id, error });
    return serverError(event);
  }
};
