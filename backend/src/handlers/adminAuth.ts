import type { APIGatewayProxyEventV2, APIGatewayProxyResultV2 } from 'aws-lambda';
import bcrypt from 'bcryptjs';
import { badRequest, ok, serverError, tooManyRequests, unauthorized } from '../lib/response';
import { adminLoginSchema, issueMessages } from '../lib/validation';
import { AdminRepository } from '../db/repositories/adminRepository';
import { consumeRateLimit } from '../db/repositories/rateLimitRepository';
import { recordAudit } from '../db/repositories/auditRepository';
import { signAdminToken } from '../lib/auth';
import { clearAdminCookie, createAdminCookie } from '../lib/cookies';
import { adminEmail, parseJsonBody, sourceIp } from './shared';

export const adminLogin = async (
  event: APIGatewayProxyEventV2,
): Promise<APIGatewayProxyResultV2> => {
  const ip = sourceIp(event);
  const allowed = await consumeRateLimit(`login:${ip}`, 8, 15 * 60);
  if (!allowed) {
    return tooManyRequests(event, 'Previše pokušaja. Pokušajte ponovo za 15 minuta.');
  }

  const body = parseJsonBody(event);
  if (body === null) return badRequest(event, 'Neispravan zahtev.');

  const parsed = adminLoginSchema.safeParse(body);
  if (!parsed.success) {
    return badRequest(event, 'Proverite email i lozinku.', issueMessages(parsed.error));
  }

  try {
    const admin = await AdminRepository.getByEmail(parsed.data.email);
    const matches = admin
      ? await bcrypt.compare(parsed.data.password, admin.passwordHash)
      : false;

    if (!admin || !matches) {
      await recordAudit({
        actor: parsed.data.email,
        action: 'ADMIN_LOGIN_FAILED',
        entityId: parsed.data.email,
        details: { ip },
      });
      return unauthorized(event, 'Email ili lozinka nisu ispravni.');
    }

    const token = signAdminToken(admin.email);
    await recordAudit({
      actor: admin.email,
      action: 'ADMIN_LOGIN',
      entityId: admin.email,
      details: { ip },
    });

    return ok(event, { email: admin.email }, [createAdminCookie(token)]);
  } catch (error) {
    console.error('admin_login_failed', { error });
    return serverError(event);
  }
};

export const adminLogout = async (
  event: APIGatewayProxyEventV2,
): Promise<APIGatewayProxyResultV2> => ok(event, { ok: true }, [clearAdminCookie()]);

export const adminSession = async (
  event: APIGatewayProxyEventV2,
): Promise<APIGatewayProxyResultV2> => {
  const email = adminEmail(event);
  if (!email) return unauthorized(event);
  return ok(event, { email });
};
