import { syncOtaCalendars } from '../services/otaSync';

/** EventBridge schedule: every 30 minutes. */
export const handler = async () => {
  const result = await syncOtaCalendars();
  console.log(
    'ota_sync_complete',
    JSON.stringify({
      enabled: result.enabled,
      units: result.results.map((item) => ({
        unitId: item.unitId,
        ok: item.ok,
        added: item.added,
        removed: item.removed,
        conflicts: item.conflicts,
        skipped: item.skipped,
        pruned: item.pruned,
        failed: item.failed,
        error: item.error,
      })),
    }),
  );
  return result;
};
