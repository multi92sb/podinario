export type BookingStatus = 'PENDING' | 'CONFIRMED' | 'DECLINED' | 'CANCELLED';

export interface Booking {
  id: string;
  unitId: string;
  unitName: string;
  checkIn: string;
  checkOut: string;
  nights: string[];
  nightsCount: number;
  guests: number;
  name: string;
  email: string;
  phone: string;
  message: string;
  status: BookingStatus;
  total: number;
  currency: string;
  source: 'website' | 'admin';
  createdAt: string;
  updatedAt: string;
  confirmedAt?: string;
  declinedAt?: string;
  cancelledAt?: string;
  declineReason?: string;
}

export type NightKind = 'BOOKING' | 'CLOSURE' | 'OTA';

export interface NightItem {
  date: string;
  unitId: string;
  kind: NightKind;
  refId: string;
  summary: string;
  createdAt: string;
}

export interface Closure {
  id: string;
  unitId: string;
  start: string;
  end: string;
  note: string;
  nights: string[];
  createdAt: string;
}

export interface AdminUser {
  email: string;
  passwordHash: string;
  role: 'ADMIN';
  createdAt: string;
}
