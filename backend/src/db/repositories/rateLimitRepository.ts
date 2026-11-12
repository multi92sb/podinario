import { UpdateCommand } from '@aws-sdk/lib-dynamodb';
import { docClient, TABLE_NAME } from '../client';
import { rateLimitPK, rateLimitSK } from '../keys';

/**
 * Fixed-window rate limit backed by DynamoDB. Returns true when the request is
 * allowed. Expired windows are removed by DynamoDB TTL.
 */
export const consumeRateLimit = async (
  key: string,
  limit: number,
  windowSeconds: number,
): Promise<boolean> => {
  const windowMs = windowSeconds * 1000;
  const windowStart = new Date(Math.floor(Date.now() / windowMs) * windowMs).toISOString();
  const expiresAt = Math.floor(Date.now() / 1000) + windowSeconds * 2;

  try {
    await docClient.send(
      new UpdateCommand({
        TableName: TABLE_NAME(),
        Key: { PK: rateLimitPK(key), SK: rateLimitSK(windowStart) },
        UpdateExpression: 'ADD #count :one SET expiresAt = :expiresAt',
        ConditionExpression: 'attribute_not_exists(#count) OR #count < :limit',
        ExpressionAttributeNames: { '#count': 'count' },
        ExpressionAttributeValues: {
          ':one': 1,
          ':limit': limit,
          ':expiresAt': expiresAt,
        },
      }),
    );
    return true;
  } catch (error) {
    if ((error as { name?: string }).name === 'ConditionalCheckFailedException') return false;
    throw error;
  }
};
