import type { APIGatewayProxyEventV2 } from 'aws-lambda';
import { getCookie, ADMIN_COOKIE } from '../lib/cookies';
import { verifyAdminToken } from '../lib/auth';

/**
 * API Gateway HTTP API request authorizer (simple response format).
 * The session token travels in an HttpOnly cookie so browser JS never sees it.
 */
export const handler = async (event: APIGatewayProxyEventV2) => {
  const token = getCookie(event, ADMIN_COOKIE);
  if (!token) return { isAuthorized: false };

  const admin = verifyAdminToken(token);
  if (!admin) return { isAuthorized: false };

  return {
    isAuthorized: true,
    context: { email: admin.email, role: admin.role },
  };
};
