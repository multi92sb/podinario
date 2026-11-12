import jwt from 'jsonwebtoken';

export interface AdminToken {
  role: 'ADMIN';
  email: string;
}

const secret = (): string => {
  const value = process.env.JWT_SECRET;
  if (!value || value.length < 24) throw new Error('JWT_SECRET is missing or too short');
  return value;
};

export const signAdminToken = (email: string): string =>
  jwt.sign({ role: 'ADMIN', email }, secret(), {
    expiresIn: '12h',
    issuer: 'podinario-booking',
  });

export const verifyAdminToken = (token: string): AdminToken | null => {
  try {
    const payload = jwt.verify(token, secret(), { issuer: 'podinario-booking' });
    if (
      typeof payload === 'object' &&
      payload !== null &&
      payload.role === 'ADMIN' &&
      typeof payload.email === 'string'
    ) {
      return { role: 'ADMIN', email: payload.email };
    }
    return null;
  } catch {
    return null;
  }
};
