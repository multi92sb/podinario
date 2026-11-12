import {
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
};
