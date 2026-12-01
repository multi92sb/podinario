/**
 * First-party, cookieless measurement.
 *
 * Sends one page view per page load plus explicit funnel events. No cookies,
 * no localStorage, no third parties and no personal data: the backend hashes
 * the IP with a daily secret and discards it.
 */

type Payload = Record<string, string>;

const endpoint = '/api/track';

const send = (payload: Payload): void => {
  const body = JSON.stringify(payload);
  try {
    if (typeof navigator.sendBeacon === 'function') {
      const blob = new Blob([body], { type: 'application/json' });
      if (navigator.sendBeacon(endpoint, blob)) return;
    }
  } catch {
    // sendBeacon is unavailable or blocked; fall back to fetch.
  }
  void fetch(endpoint, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body,
    keepalive: true,
  }).catch(() => undefined);
};

const privacyBlocked = (): boolean => {
  const nav = navigator as Navigator & { globalPrivacyControl?: boolean };
  return nav.doNotTrack === '1' || nav.globalPrivacyControl === true;
};

declare global {
  interface Window {
    podTrack?: (event: 'date_search' | 'form_start') => void;
  }
}

if (!privacyBlocked() && !window.location.pathname.startsWith('/admin')) {
  const params = new URLSearchParams(window.location.search);

  send({
    type: 'page_view',
    path: window.location.pathname,
    referrer: document.referrer,
    utmSource: params.get('utm_source') ?? '',
  });

  window.podTrack = (event) => {
    send({ type: 'event', event, path: window.location.pathname });
  };
}

export {};
