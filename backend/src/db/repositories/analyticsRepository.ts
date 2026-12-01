import { PutCommand, QueryCommand, UpdateCommand } from '@aws-sdk/lib-dynamodb';
import { docClient, TABLE_NAME } from '../client';
import { addDays, todayInBelgrade } from '../../lib/dates';
import type { Device, Source } from '../../lib/analytics';

/**
 * Daily counters live in one item per metric:
 *   PK = ANALYTICS#<date>, SK = SUMMARY | PAGE#… | SOURCE#… | DEVICE#… | EVENT#…
 * Unique visitors are deduplicated through short-lived items in a separate
 * partition so the day's counters stay small.
 */

const DAY_PK = (date: string) => `ANALYTICS#${date}`;
const VISITOR_PK = (date: string) => `ANALYTICS#VIS#${date}`;

const DAY_TTL_SECONDS = 400 * 24 * 60 * 60;
const VISITOR_TTL_SECONDS = 2 * 24 * 60 * 60;

const nowSeconds = () => Math.floor(Date.now() / 1000);

const bump = async (
  date: string,
  sk: string,
  field: string,
  amount = 1,
): Promise<void> => {
  await docClient.send(
    new UpdateCommand({
      TableName: TABLE_NAME(),
      Key: { PK: DAY_PK(date), SK: sk },
      UpdateExpression: 'ADD #field :amount SET #updatedAt = :now, expiresAt = :ttl',
      ExpressionAttributeNames: { '#field': field, '#updatedAt': 'updatedAt' },
      ExpressionAttributeValues: {
        ':amount': amount,
        ':now': new Date().toISOString(),
        ':ttl': nowSeconds() + DAY_TTL_SECONDS,
      },
    }),
  );
};

export interface PageViewInput {
  date: string;
  visitor: string;
  path: string;
  source: Source;
  device: Device;
  country: string;
  unitId?: string;
}

export const recordPageView = async (input: PageViewInput): Promise<void> => {
  const tasks: Promise<void>[] = [
    bump(input.date, 'SUMMARY', 'pageviews'),
    bump(input.date, `PAGE#${input.path}`, 'count'),
    bump(input.date, `DEVICE#${input.device}`, 'count'),
  ];

  if (input.source !== 'internal') {
    tasks.push(bump(input.date, `SOURCE#${input.source}`, 'count'));
  }
  if (input.country) {
    tasks.push(bump(input.date, `COUNTRY#${input.country}`, 'count'));
  }
  if (input.unitId) {
    tasks.push(bump(input.date, `UNIT#${input.unitId}`, 'count'));
  }

  try {
    await docClient.send(
      new PutCommand({
        TableName: TABLE_NAME(),
        Item: {
          PK: VISITOR_PK(input.date),
          SK: `VISITOR#${input.visitor}`,
          expiresAt: nowSeconds() + VISITOR_TTL_SECONDS,
        },
        ConditionExpression: 'attribute_not_exists(PK)',
      }),
    );
    tasks.push(bump(input.date, 'SUMMARY', 'visitors'));
  } catch (error) {
    if ((error as { name?: string }).name !== 'ConditionalCheckFailedException') throw error;
  }

  await Promise.all(tasks);
};

export type TrackableEvent = 'date_search' | 'form_start';

export const recordClientEvent = async (
  date: string,
  name: TrackableEvent,
): Promise<void> => {
  await bump(date, `EVENT#${name}`, 'count');
};

export type ServerEvent = 'request_sent' | 'booking_confirmed';

/** Records a business outcome that can be trusted without the browser. */
export const recordServerEvent = async (
  name: ServerEvent,
  unitId?: string,
): Promise<void> => {
  const date = todayInBelgrade();
  const tasks = [bump(date, `EVENT#${name}`, 'count')];
  if (unitId && name === 'request_sent') {
    tasks.push(bump(date, `REQUEST#${unitId}`, 'count'));
  }
  if (unitId && name === 'booking_confirmed') {
    tasks.push(bump(date, `CONFIRMED#${unitId}`, 'count'));
  }
  await Promise.all(tasks);
};

interface DayRow {
  SK: string;
  count?: number;
  pageviews?: number;
  visitors?: number;
}

export interface AnalyticsDashboard {
  range: { from: string; to: string; days: number };
  totals: { pageviews: number; visitors: number };
  daily: { date: string; pageviews: number; visitors: number }[];
  pages: { path: string; count: number }[];
  sources: { source: string; count: number }[];
  devices: { device: string; count: number }[];
  countries: { country: string; count: number }[];
  units: { unitId: string; count: number }[];
  requests: { unitId: string; count: number }[];
  funnel: {
    visitors: number;
    dateSearch: number;
    formStart: number;
    requests: number;
    confirmed: number;
  };
}

const topN = <T extends { count: number }>(items: T[], limit: number): T[] =>
  [...items].sort((a, b) => b.count - a.count).slice(0, limit);

export const getDashboard = async (days: number): Promise<AnalyticsDashboard> => {
  const to = todayInBelgrade();
  const from = addDays(to, -(days - 1));
  const dates: string[] = [];
  for (let index = 0; index < days; index += 1) dates.push(addDays(from, index));

  const responses = await Promise.all(
    dates.map((date) =>
      docClient.send(
        new QueryCommand({
          TableName: TABLE_NAME(),
          KeyConditionExpression: 'PK = :pk',
          ExpressionAttributeValues: { ':pk': DAY_PK(date) },
        }),
      ),
    ),
  );

  let pageviews = 0;
  let visitors = 0;
  let dateSearch = 0;
  let formStart = 0;
  let requests = 0;
  let confirmed = 0;

  const pages = new Map<string, number>();
  const sources = new Map<string, number>();
  const devices = new Map<string, number>();
  const countries = new Map<string, number>();
  const units = new Map<string, number>();
  const requestsByUnit = new Map<string, number>();
  const daily: AnalyticsDashboard['daily'] = [];

  const add = (map: Map<string, number>, key: string, amount: number) =>
    map.set(key, (map.get(key) ?? 0) + amount);

  responses.forEach((response, index) => {
    const rows = (response.Items ?? []) as DayRow[];
    let dayPageviews = 0;
    let dayVisitors = 0;

    for (const row of rows) {
      const count = row.count ?? 0;
      const key = row.SK;

      if (key === 'SUMMARY') {
        dayPageviews += row.pageviews ?? 0;
        dayVisitors += row.visitors ?? 0;
        continue;
      }
      if (key.startsWith('PAGE#')) add(pages, key.slice(5), count);
      else if (key.startsWith('SOURCE#')) add(sources, key.slice(7), count);
      else if (key.startsWith('DEVICE#')) add(devices, key.slice(7), count);
      else if (key.startsWith('COUNTRY#')) add(countries, key.slice(8), count);
      else if (key.startsWith('UNIT#')) add(units, key.slice(5), count);
      else if (key.startsWith('REQUEST#')) add(requestsByUnit, key.slice(8), count);
      else if (key.startsWith('EVENT#')) {
        const name = key.slice(6);
        if (name === 'date_search') dateSearch += count;
        if (name === 'form_start') formStart += count;
        if (name === 'request_sent') requests += count;
        if (name === 'booking_confirmed') confirmed += count;
      }
    }

    pageviews += dayPageviews;
    visitors += dayVisitors;
    daily.push({ date: dates[index], pageviews: dayPageviews, visitors: dayVisitors });
  });

  return {
    range: { from, to, days },
    totals: { pageviews, visitors },
    daily,
    pages: topN([...pages].map(([path, count]) => ({ path, count })), 12),
    sources: topN([...sources].map(([source, count]) => ({ source, count })), 10),
    devices: topN([...devices].map(([device, count]) => ({ device, count })), 4),
    countries: topN([...countries].map(([country, count]) => ({ country, count })), 6),
    units: topN([...units].map(([unitId, count]) => ({ unitId, count })), 5),
    requests: topN(
      [...requestsByUnit].map(([unitId, count]) => ({ unitId, count })),
      5,
    ),
    funnel: { visitors, dateSearch, formStart, requests, confirmed },
  };
};
