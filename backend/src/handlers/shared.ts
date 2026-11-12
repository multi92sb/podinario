import { randomBytes } from 'node:crypto';
import type { APIGatewayProxyEventV2 } from 'aws-lambda';
import { ADMIN_COOKIE, getCookie } from '../lib/cookies';
import { verifyAdminToken } from '../lib/auth';

export const parseJsonBody = (event: APIGatewayProxyEventV2): unknown => {
  if (!event.body) return {};
  try {
    const raw = event.isBase64Encoded
      ? Buffer.from(event.body, 'base64').toString('utf8')
      : event.body;
    return JSON.parse(raw);
  } catch {
    return null;
  }
};

export const sourceIp = (event: APIGatewayProxyEventV2): string =>
  event.requestContext?.http?.sourceIp ?? 'unknown';

/**
 * Reads the verified admin identity from the session cookie. The request
 * authorizer has already rejected invalid sessions; verifying here as well
 * keeps handlers independent of how API Gateway exposes authorizer context.
 */
export const adminEmail = (event: APIGatewayProxyEventV2): string | undefined => {
  const token = getCookie(event, ADMIN_COOKIE);
  if (!token) return undefined;
  return verifyAdminToken(token)?.email;
};

const ALPHABET = '23456789ABCDEFGHJKLMNPQRSTUVWXYZ';

/** Short, human-readable reference: POD-7K4M2Q. */
export const createBookingId = (): string => {
  const bytes = randomBytes(6);
  let id = '';
  for (const byte of bytes) id += ALPHABET[byte % ALPHABET.length];
  return `POD-${id}`;
};

export const isTransactionConflict = (error: unknown): boolean => {
  const name = (error as { name?: string }).name;
  return name === 'TransactionCanceledException' || name === 'ConditionalCheckFailedException';
};
