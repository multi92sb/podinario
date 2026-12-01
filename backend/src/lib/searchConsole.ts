import { createSign } from 'node:crypto';
import { GetParameterCommand, SSMClient } from '@aws-sdk/client-ssm';
import { addDays, todayInBelgrade } from './dates';

/**
 * Read-only Google Search Console integration.
 *
 * Credentials are a service-account JSON stored in SSM Parameter Store. The
 * account only needs to be added as a user on the podinario.rs property; the
 * scope is webmasters.readonly.
 */

interface ServiceAccount {
  client_email: string;
  private_key: string;
  token_uri?: string;
}

interface SiteEntry {
  siteUrl: string;
  permissionLevel: string;
}

export interface SearchConsoleRow {
  query: string;
  clicks: number;
  impressions: number;
  ctr: number;
  position: number;
}

export interface SearchConsoleResult {
  configured: boolean;
  siteUrl?: string;
  range?: { from: string; to: string };
  rows: SearchConsoleRow[];
  totals: { clicks: number; impressions: number; ctr: number };
  error?: string;
}

const SCOPE = 'https://www.googleapis.com/auth/webmasters.readonly';
const TOKEN_URL = 'https://oauth2.googleapis.com/token';

let cachedAccount: ServiceAccount | null | undefined;
let cachedToken: { token: string; expiresAt: number } | null = null;

const emptyResult = (): SearchConsoleResult => ({
  configured: false,
  rows: [],
  totals: { clicks: 0, impressions: 0, ctr: 0 },
});

const loadAccount = async (): Promise<ServiceAccount | null> => {
  if (cachedAccount !== undefined) return cachedAccount;

  const inline = process.env.GSC_CREDENTIALS;
  if (inline) {
    try {
      const parsed = JSON.parse(Buffer.from(inline, 'base64').toString('utf8')) as ServiceAccount;
      cachedAccount = parsed;
      return parsed;
    } catch {
      cachedAccount = null;
      return null;
    }
  }

  const name = process.env.GSC_PARAMETER_NAME;
  if (!name) {
    cachedAccount = null;
    return null;
  }

  try {
    const ssm = new SSMClient({ region: process.env.AWS_REGION ?? 'eu-west-1' });
    const result = await ssm.send(
      new GetParameterCommand({ Name: name, WithDecryption: true }),
    );
    if (!result.Parameter?.Value) {
      cachedAccount = null;
      return null;
    }
    const parsed = JSON.parse(result.Parameter.Value) as ServiceAccount;
    cachedAccount = parsed;
    return parsed;
  } catch (error) {
    if ((error as { name?: string }).name === 'ParameterNotFound') {
      // Retry on the next request so adding the key does not need a redeploy.
      cachedAccount = undefined;
      return null;
    }
    throw error;
  }
};

const getToken = async (account: ServiceAccount): Promise<string> => {
  if (cachedToken && cachedToken.expiresAt > Date.now() + 60_000) return cachedToken.token;

  const issuedAt = Math.floor(Date.now() / 1000);
  const encode = (value: unknown) =>
    Buffer.from(JSON.stringify(value)).toString('base64url');

  const signingInput = `${encode({ alg: 'RS256', typ: 'JWT' })}.${encode({
    iss: account.client_email,
    scope: SCOPE,
    aud: account.token_uri ?? TOKEN_URL,
    iat: issuedAt,
    exp: issuedAt + 3600,
  })}`;

  const signature = createSign('RSA-SHA256')
    .update(signingInput)
    .sign(account.private_key, 'base64url');

  const response = await fetch(account.token_uri ?? TOKEN_URL, {
    method: 'POST',
    headers: { 'Content-Type': 'application/x-www-form-urlencoded' },
    body: new URLSearchParams({
      grant_type: 'urn:ietf:params:oauth:grant-type:jwt-bearer',
      assertion: `${signingInput}.${signature}`,
    }),
  });

  if (!response.ok) {
    const detail = await response.text().catch(() => '');
    throw new Error(`Google token ${response.status} ${detail.slice(0, 200)}`);
  }

  const data = (await response.json()) as { access_token: string; expires_in: number };
  cachedToken = {
    token: data.access_token,
    expiresAt: Date.now() + data.expires_in * 1000,
  };
  return data.access_token;
};

/** Prefers an explicitly configured property, then any podinario.rs property. */
export const selectSite = (entries: SiteEntry[], configured?: string): string | null => {
  if (configured) return configured;
  const match = entries.find((entry) => entry.siteUrl.includes('podinario.rs'));
  return match?.siteUrl ?? null;
};

const resolveSite = async (token: string): Promise<string | null> => {
  const configured = process.env.GSC_SITE_URL;
  if (configured) return configured;

  const response = await fetch('https://www.googleapis.com/webmasters/v3/sites', {
    headers: { Authorization: `Bearer ${token}` },
  });
  if (!response.ok) throw new Error(`GSC sites ${response.status}`);

  const data = (await response.json()) as { siteEntry?: SiteEntry[] };
  return selectSite(data.siteEntry ?? []);
};

const queryRows = async (
  token: string,
  siteUrl: string,
  from: string,
  to: string,
): Promise<SearchConsoleRow[]> => {
  const response = await fetch(
    `https://www.googleapis.com/webmasters/v3/sites/${encodeURIComponent(siteUrl)}/searchAnalytics/query`,
    {
      method: 'POST',
      headers: {
        Authorization: `Bearer ${token}`,
        'Content-Type': 'application/json',
      },
      body: JSON.stringify({
        startDate: from,
        endDate: to,
        dimensions: ['query'],
        rowLimit: 25,
        dataState: 'final',
      }),
    },
  );

  if (!response.ok) {
    const detail = await response.text().catch(() => '');
    throw new Error(`GSC query ${response.status} ${detail.slice(0, 200)}`);
  }

  const data = (await response.json()) as {
    rows?: Array<{
      keys?: string[];
      clicks: number;
      impressions: number;
      ctr: number;
      position: number;
    }>;
  };

  return (data.rows ?? []).map((row) => ({
    query: row.keys?.[0] ?? '',
    clicks: Math.round(row.clicks),
    impressions: Math.round(row.impressions),
    ctr: row.ctr,
    position: row.position,
  }));
};

export const getSearchConsole = async (days: number): Promise<SearchConsoleResult> => {
  let account: ServiceAccount | null;
  try {
    account = await loadAccount();
  } catch (error) {
    console.error('search_console_config_failed', { error });
    return { ...emptyResult(), configured: true, error: 'Podešavanja nisu dostupna.' };
  }
  if (!account) return emptyResult();

  // Search Console finalises data with a 2–3 day delay.
  const to = addDays(todayInBelgrade(), -2);
  const from = addDays(to, -(days - 1));

  try {
    const token = await getToken(account);
    const siteUrl = await resolveSite(token);
    if (!siteUrl) {
      return {
        ...emptyResult(),
        configured: true,
        range: { from, to },
        error: 'Servisni nalog nema pristup podinario.rs profilu u Search Console.',
      };
    }

    const rows = await queryRows(token, siteUrl, from, to);
    const clicks = rows.reduce((total, row) => total + row.clicks, 0);
    const impressions = rows.reduce((total, row) => total + row.impressions, 0);

    return {
      configured: true,
      siteUrl,
      range: { from, to },
      rows,
      totals: {
        clicks,
        impressions,
        ctr: impressions > 0 ? clicks / impressions : 0,
      },
    };
  } catch (error) {
    console.error('search_console_failed', { error });
    return {
      ...emptyResult(),
      configured: true,
      range: { from, to },
      error: 'Google trenutno ne vraća podatke.',
    };
  }
};
