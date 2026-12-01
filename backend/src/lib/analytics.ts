import { createHmac } from 'node:crypto';
import { UNITS } from './units';

/**
 * First-party analytics helpers.
 *
 * Nothing here stores personal data: the visitor id is an HMAC of
 * (day, IP, user-agent) with a server-side secret, and the IP itself is never
 * written to DynamoDB.
 */

const SALT = process.env.ANALYTICS_SALT ?? process.env.ICAL_SECRET ?? 'podinario-analytics';

const BOT_PATTERN =
  /bot|crawler|spider|crawling|facebookexternalhit|bingpreview|headless|phanthom|lighthouse|pagespeed|curl|wget|python-requests|go-http-client|axios\/|node-fetch|okhttp/i;

export const isBot = (userAgent: string): boolean =>
  userAgent.length === 0 || BOT_PATTERN.test(userAgent);

/** Stable for one day, unusable to recover the IP or the device. */
export const visitorHash = (ip: string, userAgent: string, date: string): string =>
  createHmac('sha256', SALT).update(`${date}|${ip}|${userAgent}`).digest('hex').slice(0, 24);

export type Device = 'mobile' | 'tablet' | 'desktop';

export const deviceOf = (userAgent: string): Device => {
  if (/ipad|tablet|playbook|silk|kindle/i.test(userAgent)) return 'tablet';
  if (/mobi|iphone|ipod|android.*mobile|windows phone|opera mini/i.test(userAgent)) return 'mobile';
  return 'desktop';
};

export type Source =
  | 'google'
  | 'bing'
  | 'duckduckgo'
  | 'yahoo'
  | 'yandex'
  | 'instagram'
  | 'facebook'
  | 'booking'
  | 'airbnb'
  | 'direct'
  | 'internal'
  | 'other';

const hostOf = (value: string): string => {
  try {
    return new URL(value).hostname.toLowerCase().replace(/^www\./, '');
  } catch {
    return '';
  }
};

const ownHosts = (): string[] => {
  const hosts = new Set(['podinario.rs', 'www.podinario.rs', 'localhost']);
  const configured = process.env.SITE_URL;
  if (configured) {
    const host = hostOf(configured);
    if (host) hosts.add(host);
  }
  return [...hosts];
};

const fromUtm = (value: string): Source | undefined => {
  const source = value.trim().toLowerCase();
  if (!source) return undefined;
  if (source === 'ig' || source === 'instagram') return 'instagram';
  if (source === 'fb' || source === 'facebook' || source === 'meta') return 'facebook';
  if (source === 'google' || source === 'adwords') return 'google';
  if (source === 'bing') return 'bing';
  if (source === 'booking' || source === 'booking.com') return 'booking';
  if (source === 'airbnb') return 'airbnb';
  return 'other';
};

export const classifySource = (referrer: string, utmSource: string): Source => {
  const utm = fromUtm(utmSource);
  if (utm) return utm;

  const host = hostOf(referrer);
  if (!host) return 'direct';

  const own = ownHosts();
  if (own.some((candidate) => host === candidate || host.endsWith(`.${candidate}`))) {
    return 'internal';
  }

  if (/(^|\.)google\./.test(host)) return 'google';
  if (/(^|\.)bing\./.test(host)) return 'bing';
  if (/(^|\.)duckduckgo\./.test(host)) return 'duckduckgo';
  if (/(^|\.)yahoo\./.test(host)) return 'yahoo';
  if (/(^|\.)yandex\./.test(host)) return 'yandex';
  if (/(^|\.)instagram\./.test(host)) return 'instagram';
  if (/(^|\.)facebook\./.test(host) || /(^|\.)fb\./.test(host)) return 'facebook';
  if (/(^|\.)booking\.com$/.test(host)) return 'booking';
  if (/(^|\.)airbnb\./.test(host)) return 'airbnb';

  return 'other';
};

/** Path without query/hash, always leading slash, capped for storage. */
export const normalizePath = (raw: string): string => {
  const path = (raw.split('?')[0] ?? '').split('#')[0] ?? '';
  const withSlash = path.startsWith('/') ? path : `/${path}`;
  return withSlash.length > 180 ? withSlash.slice(0, 180) : withSlash;
};

export const isTrackablePath = (path: string): boolean =>
  !path.startsWith('/api/') && !path.startsWith('/admin');

export const unitIdFromPath = (path: string): string | undefined =>
  UNITS.find((unit) => path.startsWith(`/smestaj/${unit.slug}/`))?.id;

export const countryOf = (event: {
  headers?: Record<string, string | undefined>;
}): string => {
  const headers = event.headers ?? {};
  let value = '';
  for (const [name, headerValue] of Object.entries(headers)) {
    if (name.toLowerCase() === 'cloudfront-viewer-country') {
      value = headerValue ?? '';
      break;
    }
  }
  return /^[A-Za-z]{2}$/.test(value) ? value.toUpperCase() : '';
};
