import { randomBytes } from 'node:crypto';
import { PutCommand } from '@aws-sdk/lib-dynamodb';
import { docClient, TABLE_NAME } from '../client';
import { auditPK, auditSK } from '../keys';

export interface AuditEvent {
  actor: string;
  action: string;
  entityId: string;
  details?: Record<string, unknown>;
}

/** Best-effort audit trail; failures must never break a booking operation. */
export const recordAudit = async (event: AuditEvent): Promise<void> => {
  const timestamp = new Date().toISOString();
  const id = randomBytes(4).toString('hex');
  const expiresAt = Math.floor(Date.now() / 1000) + 2 * 365 * 24 * 60 * 60;

  try {
    await docClient.send(
      new PutCommand({
        TableName: TABLE_NAME(),
        Item: {
          PK: auditPK(),
          SK: auditSK(timestamp, id),
          entityType: 'AUDIT',
          ...event,
          createdAt: timestamp,
          expiresAt,
        },
      }),
    );
  } catch (error) {
    console.error('audit_write_failed', { action: event.action, error });
  }
};
