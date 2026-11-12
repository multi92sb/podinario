import {
  BatchWriteCommand,
  PutCommand,
  QueryCommand,
  TransactWriteCommand,
} from '@aws-sdk/lib-dynamodb';
import { docClient, TABLE_NAME } from '../client';
import { closureSK, nightSK, unitPK } from '../keys';
import type { Closure, NightItem } from '../../types';

const toNight = (item: Record<string, unknown>): NightItem => ({
  date: item.date as string,
  unitId: item.unitId as string,
  kind: item.kind as NightItem['kind'],
  refId: item.refId as string,
  summary: item.summary as string,
  createdAt: item.createdAt as string,
});

export const OccupancyRepository = {
  async listNights(unitId: string, from: string, to: string): Promise<NightItem[]> {
    const result = await docClient.send(
      new QueryCommand({
        TableName: TABLE_NAME(),
        KeyConditionExpression: 'PK = :pk AND SK BETWEEN :from AND :to',
        ExpressionAttributeValues: {
          ':pk': unitPK(unitId),
          ':from': nightSK(from),
          ':to': nightSK(to),
        },
      }),
    );
    return (result.Items ?? []).map(toNight);
  },

  async findConflicts(unitId: string, nights: string[]): Promise<string[]> {
    if (!nights.length) return [];
    const sorted = [...nights].sort();
    const occupied = await this.listNights(unitId, sorted[0], sorted[sorted.length - 1]);
    const taken = new Set(occupied.map((night) => night.date));
    return nights.filter((date) => taken.has(date));
  },

  async listClosures(unitId: string): Promise<Closure[]> {
    const result = await docClient.send(
      new QueryCommand({
        TableName: TABLE_NAME(),
        KeyConditionExpression: 'PK = :pk AND begins_with(SK, :prefix)',
        ExpressionAttributeValues: {
          ':pk': unitPK(unitId),
          ':prefix': 'CLOSURE#',
        },
      }),
    );
    return (result.Items ?? []) as unknown as Closure[];
  },

  async getClosure(unitId: string, id: string): Promise<Closure | undefined> {
    const closures = await this.listClosures(unitId);
    return closures.find((closure) => closure.id === id);
  },

  async createClosure(closure: Closure): Promise<void> {
    const table = TABLE_NAME();

    await docClient.send(
      new TransactWriteCommand({
        TransactItems: [
          {
            Put: {
              TableName: table,
              Item: {
                ...closure,
                PK: unitPK(closure.unitId),
                SK: closureSK(closure.start, closure.id),
                entityType: 'CLOSURE',
              },
              ConditionExpression: 'attribute_not_exists(PK)',
            },
          },
          ...closure.nights.map((date) => ({
            Put: {
              TableName: table,
              Item: {
                PK: unitPK(closure.unitId),
                SK: nightSK(date),
                entityType: 'NIGHT',
                date,
                unitId: closure.unitId,
                kind: 'CLOSURE',
                refId: closure.id,
                summary: closure.note || 'Zatvoreno',
                createdAt: closure.createdAt,
              },
              ConditionExpression: 'attribute_not_exists(PK)',
            },
          })),
        ],
      }),
    );
  },

  async deleteClosure(closure: Closure): Promise<void> {
    const table = TABLE_NAME();

    await docClient.send(
      new TransactWriteCommand({
        TransactItems: [
          ...closure.nights.map((date) => ({
            Delete: {
              TableName: table,
              Key: { PK: unitPK(closure.unitId), SK: nightSK(date) },
              ConditionExpression:
                'attribute_not_exists(PK) OR (refId = :id AND kind = :closure)',
              ExpressionAttributeValues: { ':id': closure.id, ':closure': 'CLOSURE' },
            },
          })),
          {
            Delete: {
              TableName: table,
              Key: {
                PK: unitPK(closure.unitId),
                SK: closureSK(closure.start, closure.id),
              },
            },
          },
        ],
      }),
    );
  },

  /**
   * Replaces only OTA (`kind=OTA`) nights for a unit. Existing site bookings and
   * owner closures are never overwritten; a conflict is reported instead.
   */
  async replaceOtaNights(
    unitId: string,
    desired: Map<string, { refId: string; summary: string }>,
    from: string,
    to: string,
  ): Promise<{ added: number; removed: number; conflicts: number; failed: number }> {
    const table = TABLE_NAME();
    const existing = await this.listNights(unitId, from, to);

    const existingOta = new Map(existing.filter((night) => night.kind === 'OTA').map((night) => [night.date, night]));
    const occupiedBySite = new Set(
      existing.filter((night) => night.kind === 'BOOKING' || night.kind === 'CLOSURE').map((night) => night.date),
    );

    const toDelete = [...existingOta.entries()]
      .filter(([date, night]) => !desired.has(date) || desired.get(date)?.refId !== night.refId)
      .map(([date]) => date);

    let conflicts = 0;
    const toPut = [...desired.entries()].filter(([date]) => {
      if (occupiedBySite.has(date)) {
        conflicts += 1;
        return false;
      }
      const current = existingOta.get(date);
      return !current || current.refId !== desired.get(date)?.refId;
    });

    for (let index = 0; index < toDelete.length; index += 25) {
      let requestItems: Record<string, { DeleteRequest: { Key: Record<string, string> } }[]> = {
        [table]: toDelete.slice(index, index + 25).map((date) => ({
          DeleteRequest: { Key: { PK: unitPK(unitId), SK: nightSK(date) } },
        })),
      };
      while (Object.keys(requestItems).length > 0) {
        const response = await docClient.send(new BatchWriteCommand({ RequestItems: requestItems }));
        requestItems = (response.UnprocessedItems ?? {}) as typeof requestItems;
      }
    }

    let added = 0;
    let failed = 0;
    const now = new Date().toISOString();

    for (let index = 0; index < toPut.length; index += 50) {
      const chunk = toPut.slice(index, index + 50);
      try {
        await docClient.send(
          new TransactWriteCommand({
            TransactItems: chunk.map(([date, item]) => ({
              Put: {
                TableName: table,
                Item: {
                  PK: unitPK(unitId),
                  SK: nightSK(date),
                  entityType: 'NIGHT',
                  date,
                  unitId,
                  kind: 'OTA',
                  refId: item.refId,
                  summary: item.summary,
                  createdAt: now,
                },
                ConditionExpression: 'attribute_not_exists(PK) OR kind = :ota',
                ExpressionAttributeValues: { ':ota': 'OTA' },
              },
            })),
          }),
        );
        added += chunk.length;
      } catch (error) {
        console.error('ota_transaction_failed', { unitId, size: chunk.length, error });
        const results = await Promise.allSettled(
          chunk.map(([date, item]) =>
            docClient.send(
              new PutCommand({
                TableName: table,
                Item: {
                  PK: unitPK(unitId),
                  SK: nightSK(date),
                  entityType: 'NIGHT',
                  date,
                  unitId,
                  kind: 'OTA',
                  refId: item.refId,
                  summary: item.summary,
                  createdAt: now,
                },
                ConditionExpression: 'attribute_not_exists(PK) OR kind = :ota',
                ExpressionAttributeValues: { ':ota': 'OTA' },
              }),
            ),
          ),
        );
        for (const result of results) {
          if (result.status === 'fulfilled') added += 1;
          else failed += 1;
        }
      }
    }

    return { added, removed: toDelete.length, conflicts, failed };
  },
};
