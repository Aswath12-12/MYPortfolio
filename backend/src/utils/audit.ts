import { db } from '../db/connection.js';

export async function logAdminActivity(params: {
  adminId?: number | null;
  action: string;
  entityType: string;
  entityId?: number | null;
  details?: Record<string, unknown>;
  ipAddress?: string;
}): Promise<void> {
  try {
    await db.query(
      `INSERT INTO admin_activity_logs (admin_id, action, entity_type, entity_id, details, ip_address)
       VALUES ($1, $2, $3, $4, $5::jsonb, $6)`,
      [
        params.adminId ?? null,
        params.action,
        params.entityType,
        params.entityId ?? null,
        JSON.stringify(params.details ?? {}),
        params.ipAddress ?? '',
      ]
    );
  } catch (err) {
    console.error('[Audit] Failed to record activity log:', err);
  }
}
