import type { APIGatewayProxyEventV2, APIGatewayProxyResultV2 } from 'aws-lambda';
import { z } from 'zod';
import { todayInBelgrade } from '../lib/dates';
import { noContent } from '../lib/response';
import {
  classifySource,
  countryOf,
  deviceOf,
  isBot,
  isTrackablePath,
  normalizePath,
  unitIdFromPath,
  visitorHash,
} from '../lib/analytics';
import {
  recordClientEvent,
  recordPageView,
} from '../db/repositories/analyticsRepository';
import { consumeRateLimit } from '../db/repositories/rateLimitRepository';
import { parseJsonBody, sourceIp } from './shared';

const trackSchema = z.object({
  type: z.enum(['page_view', 'event']).default('page_view'),
  path: z.string().max(300).default('/'),
  referrer: z.string().max(600).default(''),
  utmSource: z.string().max(80).default(''),
  event: z.enum(['date_search', 'form_start']).optional(),
});

const header = (event: APIGatewayProxyEventV2, name: string): string => {
  for (const [key, value] of Object.entries(event.headers ?? {})) {
    if (key.toLowerCase() === name) return value ?? '';
  }
  return '';
};

/**
 * Public, fire-and-forget collector. It always answers 204 so a tracking
 * failure can never break a page or a booking, and it silently drops bots,
 * /api and /admin traffic and anything that does not validate.
 */
export const track = async (
  event: APIGatewayProxyEventV2,
): Promise<APIGatewayProxyResultV2> => {
  try {
    const userAgent = header(event, 'user-agent');
    if (isBot(userAgent)) return noContent(event);

    const ip = sourceIp(event);
    const allowed = await consumeRateLimit(`track:${ip}`, 240, 60);
    if (!allowed) return noContent(event);

    const body = parseJsonBody(event);
    if (!body || typeof body !== 'object') return noContent(event);

    const parsed = trackSchema.safeParse(body);
    if (!parsed.success) return noContent(event);

    const data = parsed.data;
    const date = todayInBelgrade();

    if (data.type === 'page_view') {
      const path = normalizePath(data.path);
      if (!isTrackablePath(path)) return noContent(event);

      await recordPageView({
        date,
        visitor: visitorHash(ip, userAgent, date),
        path,
        source: classifySource(data.referrer, data.utmSource),
        device: deviceOf(userAgent),
        country: countryOf(event),
        unitId: unitIdFromPath(path),
      });
    } else if (data.event) {
      await recordClientEvent(date, data.event);
    }
  } catch (error) {
    console.error('track_failed', { error });
  }

  return noContent(event);
};
