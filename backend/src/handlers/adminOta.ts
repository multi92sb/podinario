import type { APIGatewayProxyEventV2, APIGatewayProxyResultV2 } from 'aws-lambda';
import { ok, serverError } from '../lib/response';
import { syncOtaCalendars } from '../services/otaSync';
import { recordAudit } from '../db/repositories/auditRepository';
import { adminEmail } from './shared';

export const syncOtaNow = async (
  event: APIGatewayProxyEventV2,
): Promise<APIGatewayProxyResultV2> => {
  try {
    const result = await syncOtaCalendars();
    await recordAudit({
      actor: adminEmail(event) ?? 'admin',
      action: 'OTA_SYNC_MANUAL',
      entityId: 'booking.com',
      details: { results: result.results },
    });
    return ok(event, result);
  } catch (error) {
    console.error('admin_ota_sync_failed', { error });
    return serverError(event, 'Sinhronizacija nije uspela.');
  }
};
