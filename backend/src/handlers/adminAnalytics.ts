import type { APIGatewayProxyEventV2, APIGatewayProxyResultV2 } from 'aws-lambda';
import { unauthorized, ok, serverError } from '../lib/response';
import { getDashboard } from '../db/repositories/analyticsRepository';
import { getSearchConsole } from '../lib/searchConsole';
import { adminEmail } from './shared';

const ALLOWED_RANGES = [7, 30, 90];

export const getAnalytics = async (
  event: APIGatewayProxyEventV2,
): Promise<APIGatewayProxyResultV2> => {
  if (!adminEmail(event)) return unauthorized(event);

  const requested = Number(event.queryStringParameters?.days ?? 30);
  const days = ALLOWED_RANGES.includes(requested) ? requested : 30;

  try {
    const [dashboard, searchConsole] = await Promise.all([
      getDashboard(days),
      getSearchConsole(days),
    ]);
    return ok(event, { ...dashboard, searchConsole });
  } catch (error) {
    console.error('analytics_dashboard_failed', { days, error });
    return serverError(event, 'Analitika trenutno nije dostupna.');
  }
};
