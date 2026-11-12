import {
  DeleteCommand,
  GetCommand,
  PutCommand,
  QueryCommand,
  TransactWriteCommand,
  UpdateCommand,
} from '@aws-sdk/lib-dynamodb';
import { docClient, TABLE_NAME } from '../client';
import { BOOKINGS_GSI_PK, bookingPK, bookingsGSI, bookingSK, nightSK, unitPK } from '../keys';
import type { Booking, BookingStatus } from '../../types';

const toBooking = (item: Record<string, unknown> | undefined): Booking | undefined =>
  item as Booking | undefined;

export const BookingRepository = {
  async create(booking: Booking): Promise<void> {
    await docClient.send(
      new PutCommand({
        TableName: TABLE_NAME(),
        Item: {
          ...booking,
          PK: bookingPK(booking.id),
          SK: bookingSK(),
          entityType: 'BOOKING',
          GSI1PK: BOOKINGS_GSI_PK,
          GSI1SK: bookingsGSI(booking.createdAt, booking.id),
        },
        ConditionExpression: 'attribute_not_exists(PK)',
      }),
    );
  },

  async getById(id: string): Promise<Booking | undefined> {
    const result = await docClient.send(
      new GetCommand({
        TableName: TABLE_NAME(),
        Key: { PK: bookingPK(id), SK: bookingSK() },
      }),
    );
    return toBooking(result.Item);
  },

  async listRecent(status?: BookingStatus, limit = 200): Promise<Booking[]> {
    const result = await docClient.send(
      new QueryCommand({
        TableName: TABLE_NAME(),
        IndexName: 'BookingsByCreated',
        KeyConditionExpression: 'GSI1PK = :pk',
        ExpressionAttributeValues: { ':pk': BOOKINGS_GSI_PK },
        ScanIndexForward: false,
        Limit: limit,
      }),
    );
    const bookings = (result.Items ?? []) as Booking[];
    return status ? bookings.filter((booking) => booking.status === status) : bookings;
  },

  async updateStatus(
    id: string,
    next: BookingStatus,
    patch: Partial<Booking> = {},
    expected: BookingStatus = 'PENDING',
  ): Promise<Booking> {
    const updatedAt = new Date().toISOString();
    const names: Record<string, string> = { '#status': 'status' };
    const values: Record<string, unknown> = {
      ':status': next,
      ':expected': expected,
      ':updatedAt': updatedAt,
    };
    const assignments = ['#status = :status', 'updatedAt = :updatedAt'];

    for (const [key, value] of Object.entries(patch)) {
      if (value === undefined) continue;
      names[`#${key}`] = key;
      values[`:${key}`] = value;
      assignments.push(`#${key} = :${key}`);
    }

    const result = await docClient.send(
      new UpdateCommand({
        TableName: TABLE_NAME(),
        Key: { PK: bookingPK(id), SK: bookingSK() },
        UpdateExpression: `SET ${assignments.join(', ')}`,
        ConditionExpression: '#status = :expected',
        ExpressionAttributeNames: names,
        ExpressionAttributeValues: values,
        ReturnValues: 'ALL_NEW',
      }),
    );
    return toBooking(result.Attributes) as Booking;
  },

  /**
   * Confirms a pending request and blocks every night in one transaction.
   * If any night is taken in the meantime the transaction fails with 409.
   */
  async approve(booking: Booking): Promise<Booking> {
    const now = new Date().toISOString();
    const table = TABLE_NAME();

    const nightPuts = booking.nights.map((date) => ({
      Put: {
        TableName: table,
        Item: {
          PK: unitPK(booking.unitId),
          SK: nightSK(date),
          entityType: 'NIGHT',
          date,
          unitId: booking.unitId,
          kind: 'BOOKING',
          refId: booking.id,
          summary: booking.name,
          createdAt: now,
        },
        ConditionExpression: 'attribute_not_exists(PK)',
      },
    }));

    await docClient.send(
      new TransactWriteCommand({
        TransactItems: [
          {
            Update: {
              TableName: table,
              Key: { PK: bookingPK(booking.id), SK: bookingSK() },
              UpdateExpression:
                'SET #status = :confirmed, confirmedAt = :now, updatedAt = :now',
              ConditionExpression: '#status = :pending',
              ExpressionAttributeNames: { '#status': 'status' },
              ExpressionAttributeValues: {
                ':confirmed': 'CONFIRMED',
                ':pending': 'PENDING',
                ':now': now,
              },
            },
          },
          ...nightPuts,
        ],
      }),
    );

    return { ...booking, status: 'CONFIRMED', confirmedAt: now, updatedAt: now };
  },

  async cancel(booking: Booking): Promise<Booking> {
    const now = new Date().toISOString();
    const table = TABLE_NAME();

    await docClient.send(
      new TransactWriteCommand({
        TransactItems: [
          ...booking.nights.map((date) => ({
            Delete: {
              TableName: table,
              Key: { PK: unitPK(booking.unitId), SK: nightSK(date) },
              ConditionExpression:
                'attribute_not_exists(PK) OR (refId = :id AND kind = :booking)',
              ExpressionAttributeValues: { ':id': booking.id, ':booking': 'BOOKING' },
            },
          })),
          {
            Update: {
              TableName: table,
              Key: { PK: bookingPK(booking.id), SK: bookingSK() },
              UpdateExpression:
                'SET #status = :cancelled, cancelledAt = :now, updatedAt = :now',
              ConditionExpression: '#status = :confirmed',
              ExpressionAttributeNames: { '#status': 'status' },
              ExpressionAttributeValues: {
                ':cancelled': 'CANCELLED',
                ':confirmed': 'CONFIRMED',
                ':now': now,
              },
            },
          },
        ],
      }),
    );

    return { ...booking, status: 'CANCELLED', cancelledAt: now, updatedAt: now };
  },
};
