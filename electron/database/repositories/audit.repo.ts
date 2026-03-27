import { getDb } from '../connection';
import type { AuditLog } from '../../shared/types';

/**
 * Insert an audit-log entry.
 *
 * @param tableName  - The table that was modified (e.g. 'patient')
 * @param recordId   - The primary-key id of the affected row
 * @param action     - One of 'create' | 'update' | 'delete' | 'restore'
 * @param oldValues  - (optional) JSON-serialisable snapshot before the change
 * @param newValues  - (optional) JSON-serialisable snapshot after the change
 */
export function log(
  tableName: string,
  recordId: number,
  action: string,
  oldValues?: unknown,
  newValues?: unknown
): void {
  const db = getDb();
  db.prepare(
    `INSERT INTO audit_log (table_name, record_id, action, old_values, new_values)
     VALUES (?, ?, ?, ?, ?)`
  ).run(
    tableName,
    recordId,
    action,
    oldValues != null ? JSON.stringify(oldValues) : null,
    newValues != null ? JSON.stringify(newValues) : null
  );
}

/**
 * Retrieve all audit-log entries for a specific record.
 *
 * @param tableName - The table name to filter on
 * @param recordId  - The record id to filter on
 * @returns Array of AuditLog rows, newest first
 */
export function getByRecord(
  tableName: string,
  recordId: number
): AuditLog[] {
  const db = getDb();
  return db
    .prepare(
      `SELECT id, table_name, record_id, action, old_values, new_values, timestamp
       FROM audit_log
       WHERE table_name = ? AND record_id = ?
       ORDER BY timestamp DESC`
    )
    .all(tableName, recordId) as AuditLog[];
}
