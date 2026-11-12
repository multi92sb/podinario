import type { APIGatewayProxyEventV2 } from 'aws-lambda';

export const ADMIN_COOKIE = 'podinario_admin';
const COOKIE_MAX_AGE = 12 * 60 * 60;

export const getCookie = (event: APIGatewayProxyEventV2, name: string): string | undefined => {
  const fromArray = event.cookies?.find((cookie) => cookie.startsWith(`${name}=`));
  if (fromArray) return decodeURIComponent(fromArray.slice(name.length + 1));

  const header = event.headers?.cookie ?? event.headers?.Cookie ?? '';
  if (!header) return undefined;

  for (const part of header.split(';')) {
    const trimmed = part.trim();
    if (!trimmed.startsWith(`${name}=`)) continue;
    return decodeURIComponent(trimmed.slice(name.length + 1));
  }
  return undefined;
};

const isOffline = (): boolean => process.env.IS_OFFLINE === 'true';

export const createAdminCookie = (token: string): string =>
  `${ADMIN_COOKIE}=${encodeURIComponent(token)}; HttpOnly; Path=/; Max-Age=${COOKIE_MAX_AGE}; SameSite=Lax${isOffline() ? '' : '; Secure'}`;

export const clearAdminCookie = (): string =>
  `${ADMIN_COOKIE}=; HttpOnly; Path=/; Max-Age=0; SameSite=Lax${isOffline() ? '' : '; Secure'}`;
