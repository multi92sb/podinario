import { GetCommand, PutCommand, UpdateCommand } from '@aws-sdk/lib-dynamodb';
import { docClient, TABLE_NAME } from '../client';
import { adminPK, adminSK } from '../keys';
import type { AdminUser } from '../../types';

export const AdminRepository = {
  async getByEmail(email: string): Promise<AdminUser | undefined> {
    const result = await docClient.send(
      new GetCommand({
        TableName: TABLE_NAME(),
        Key: { PK: adminPK(email), SK: adminSK() },
      }),
    );
    return result.Item as AdminUser | undefined;
  },

  async upsertPassword(email: string, passwordHash: string): Promise<void> {
    const existing = await this.getByEmail(email);
    if (existing) {
      await docClient.send(
        new UpdateCommand({
          TableName: TABLE_NAME(),
          Key: { PK: adminPK(email), SK: adminSK() },
          UpdateExpression: 'SET passwordHash = :hash, updatedAt = :now',
          ExpressionAttributeValues: {
            ':hash': passwordHash,
            ':now': new Date().toISOString(),
          },
        }),
      );
      return;
    }

    await docClient.send(
      new PutCommand({
        TableName: TABLE_NAME(),
        Item: {
          PK: adminPK(email),
          SK: adminSK(),
          entityType: 'ADMIN',
          email: email.trim().toLowerCase(),
          passwordHash,
          role: 'ADMIN',
          createdAt: new Date().toISOString(),
        },
        ConditionExpression: 'attribute_not_exists(PK)',
      }),
    );
  },
};
