import { getDb } from '../connection';
import * as auditRepo from './audit.repo';
import type { Patient, CreatePatientData, PaginatedResult } from '../../shared/types';

// ─── List ───────────────────────────────────────────────────────────────────

export function list(params: {
  search?: string;
  status?: string;
  page?: number;
  limit?: number;
}): PaginatedResult<Patient> {
  const db = getDb();

  const page = Math.max(params.page ?? 1, 1);
  const limit = Math.max(params.limit ?? 25, 1);
  const offset = (page - 1) * limit;

  const conditions: string[] = [];
  const bindings: unknown[] = [];

  // Exclude soft-deleted unless explicitly asking for archived
  if (params.status === 'archived') {
    conditions.push('status = ?');
    bindings.push('archived');
  } else if (params.status) {
    conditions.push('status = ?');
    conditions.push('deleted_at IS NULL');
    bindings.push(params.status);
  } else {
    conditions.push('deleted_at IS NULL');
  }

  // Free-text search across key columns
  if (params.search) {
    const like = `%${params.search}%`;
    conditions.push(
      '(first_name LIKE ? OR last_name LIKE ? OR phone LIKE ? OR email LIKE ?)'
    );
    bindings.push(like, like, like, like);
  }

  const where = conditions.length > 0 ? `WHERE ${conditions.join(' AND ')}` : '';

  const total = (
    db.prepare(`SELECT COUNT(*) AS cnt FROM patient ${where}`).get(...bindings) as {
      cnt: number;
    }
  ).cnt;

  const data = db
    .prepare(
      `SELECT * FROM patient ${where} ORDER BY last_name ASC, first_name ASC LIMIT ? OFFSET ?`
    )
    .all(...bindings, limit, offset) as Patient[];

  return { data, total };
}

// ─── Get by ID ──────────────────────────────────────────────────────────────

export function getById(id: number): Patient | undefined {
  const db = getDb();
  return db.prepare('SELECT * FROM patient WHERE id = ?').get(id) as
    | Patient
    | undefined;
}

// ─── Create ─────────────────────────────────────────────────────────────────

export function create(data: CreatePatientData): Patient {
  const db = getDb();

  const columns: string[] = [];
  const placeholders: string[] = [];
  const values: unknown[] = [];

  const fields: (keyof CreatePatientData)[] = [
    'first_name',
    'last_name',
    'birth_date',
    'sex',
    'phone',
    'email',
    'address',
    'insurance_info',
    'emergency_contact',
    'referring_doctor',
    'notes',
  ];

  for (const field of fields) {
    if (data[field] !== undefined) {
      columns.push(field);
      placeholders.push('?');
      values.push(data[field]);
    }
  }

  const result = db
    .prepare(
      `INSERT INTO patient (${columns.join(', ')}) VALUES (${placeholders.join(', ')})`
    )
    .run(...values);

  const created = getById(result.lastInsertRowid as number) as Patient;

  auditRepo.log('patient', created.id, 'create', null, created);

  return created;
}

// ─── Update ─────────────────────────────────────────────────────────────────

export function update(id: number, data: Partial<Patient>): Patient {
  const db = getDb();
  const old = getById(id);
  if (!old) {
    throw new Error(`Patient with id ${id} not found`);
  }

  // Build SET clause dynamically from the provided fields
  const allowedFields: (keyof Patient)[] = [
    'first_name',
    'last_name',
    'birth_date',
    'sex',
    'phone',
    'email',
    'address',
    'insurance_info',
    'emergency_contact',
    'referring_doctor',
    'notes',
    'status',
  ];

  const setClauses: string[] = [];
  const values: unknown[] = [];

  for (const field of allowedFields) {
    if (data[field] !== undefined) {
      setClauses.push(`${field} = ?`);
      values.push(data[field]);
    }
  }

  if (setClauses.length === 0) {
    return old;
  }

  // Always bump updated_at
  setClauses.push("updated_at = datetime('now')");
  values.push(id);

  db.prepare(
    `UPDATE patient SET ${setClauses.join(', ')} WHERE id = ?`
  ).run(...values);

  const updated = getById(id) as Patient;

  auditRepo.log('patient', id, 'update', old, updated);

  return updated;
}

// ─── Archive (soft-delete) ──────────────────────────────────────────────────

export function archive(id: number): void {
  const db = getDb();
  const old = getById(id);
  if (!old) {
    throw new Error(`Patient with id ${id} not found`);
  }

  db.prepare(
    "UPDATE patient SET status = 'archived', deleted_at = datetime('now'), updated_at = datetime('now') WHERE id = ?"
  ).run(id);

  const updated = getById(id) as Patient;
  auditRepo.log('patient', id, 'delete', old, updated);
}

// ─── Restore ────────────────────────────────────────────────────────────────

export function restore(id: number): void {
  const db = getDb();
  const old = getById(id);
  if (!old) {
    throw new Error(`Patient with id ${id} not found`);
  }

  db.prepare(
    "UPDATE patient SET status = 'active', deleted_at = NULL, updated_at = datetime('now') WHERE id = ?"
  ).run(id);

  const updated = getById(id) as Patient;
  auditRepo.log('patient', id, 'restore', old, updated);
}

// ─── Stats ──────────────────────────────────────────────────────────────────

export function getStats(): { totalActive: number; totalArchived: number } {
  const db = getDb();

  const active = (
    db
      .prepare(
        "SELECT COUNT(*) AS cnt FROM patient WHERE status = 'active' AND deleted_at IS NULL"
      )
      .get() as { cnt: number }
  ).cnt;

  const archived = (
    db
      .prepare(
        "SELECT COUNT(*) AS cnt FROM patient WHERE status = 'archived'"
      )
      .get() as { cnt: number }
  ).cnt;

  return { totalActive: active, totalArchived: archived };
}
