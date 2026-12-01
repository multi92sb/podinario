import type { APIGatewayProxyEventV2, APIGatewayProxyResultV2 } from 'aws-lambda';

const allowedOrigins = (process.env.CORS_ORIGINS ?? 'http://localhost:4321')
  .split(',')
  .map((origin) => origin.trim())
  .filter(Boolean);

const baseHeaders = {
  'Content-Type': 'application/json; charset=utf-8',
  'X-Content-Type-Options': 'nosniff',
};

const corsHeaders = (event: APIGatewayProxyEventV2): Record<string, string> => {
  const origin = event.headers?.origin ?? event.headers?.Origin;
  if (origin && allowedOrigins.includes(origin)) {
    return {
      'Access-Control-Allow-Origin': origin,
      'Access-Control-Allow-Credentials': 'true',
      Vary: 'Origin',
    };
  }
  return {};
};

export const json = (
  event: APIGatewayProxyEventV2,
  statusCode: number,
  body: unknown,
  extraHeaders: Record<string, string> = {},
  cookies?: string[],
): APIGatewayProxyResultV2 => ({
  statusCode,
  headers: { ...baseHeaders, ...corsHeaders(event), ...extraHeaders },
  ...(cookies ? { cookies } : {}),
  body: JSON.stringify(body),
});

export const ok = (event: APIGatewayProxyEventV2, body: unknown, cookies?: string[]) =>
  json(event, 200, body, {}, cookies);

export const text = (
  event: APIGatewayProxyEventV2,
  statusCode: number,
  body: string,
  contentType: string,
  extraHeaders: Record<string, string> = {},
): APIGatewayProxyResultV2 => ({
  statusCode,
  headers: {
    'Content-Type': `${contentType}; charset=utf-8`,
    'X-Content-Type-Options': 'nosniff',
    ...corsHeaders(event),
    ...extraHeaders,
  },
  body,
});

export const created = (event: APIGatewayProxyEventV2, body: unknown) =>
  json(event, 201, body);

/** Empty success used by fire-and-forget endpoints such as /api/track. */
export const noContent = (event: APIGatewayProxyEventV2): APIGatewayProxyResultV2 => ({
  statusCode: 204,
  headers: {
    'Cache-Control': 'no-store',
    ...corsHeaders(event),
  },
});

export const badRequest = (event: APIGatewayProxyEventV2, message: string, details?: unknown) =>
  json(event, 400, { error: message, ...(details ? { details } : {}) });

export const unauthorized = (event: APIGatewayProxyEventV2, message = 'Niste prijavljeni.') =>
  json(event, 401, { error: message });

export const forbidden = (event: APIGatewayProxyEventV2, message = 'Pristup nije dozvoljen.') =>
  json(event, 403, { error: message });

export const notFound = (event: APIGatewayProxyEventV2, message = 'Nije pronađeno.') =>
  json(event, 404, { error: message });

export const conflict = (event: APIGatewayProxyEventV2, message: string) =>
  json(event, 409, { error: message });

export const tooManyRequests = (
  event: APIGatewayProxyEventV2,
  message = 'Previše zahteva. Pokušajte ponovo kasnije.',
) => json(event, 429, { error: message });

export const serverError = (event: APIGatewayProxyEventV2, message = 'Greška na serveru.') =>
  json(event, 500, { error: message });

export const isOriginAllowed = (event: APIGatewayProxyEventV2): boolean => {
  const origin = event.headers?.origin ?? event.headers?.Origin;
  if (!origin) return true;
  return allowedOrigins.includes(origin);
};
