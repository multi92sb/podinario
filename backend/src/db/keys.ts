export const unitPK = (unitId: string) => `UNIT#${unitId}`;
export const nightSK = (date: string) => `NIGHT#${date}`;
export const closureSK = (start: string, id: string) => `CLOSURE#${start}#${id}`;

export const bookingPK = (id: string) => `BOOKING#${id}`;
export const bookingSK = () => 'META';

export const adminPK = (email: string) => `ADMIN#${email.trim().toLowerCase()}`;
export const adminSK = () => 'PROFILE';

export const rateLimitPK = (key: string) => `RATE#${key}`;
export const rateLimitSK = (window: string) => `WINDOW#${window}`;

export const auditPK = () => 'AUDIT';
export const auditSK = (timestamp: string, id: string) => `EVENT#${timestamp}#${id}`;

export const BOOKINGS_GSI_PK = 'BOOKINGS';
export const bookingsGSI = (createdAt: string, id: string) => `CREATED#${createdAt}#${id}`;
