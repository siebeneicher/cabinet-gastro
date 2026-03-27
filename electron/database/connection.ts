import Database from 'better-sqlite3';
import * as path from 'node:path';
import * as fs from 'node:fs';

let db: Database.Database | null = null;

// ─── Embedded migration SQL ─────────────────────────────────────────────────
// This is embedded so we don't have to worry about resolving .sql file paths
// after tsc compilation. The canonical copy also lives in migrations/001-initial.sql.

const MIGRATION_001_INITIAL = `
CREATE TABLE IF NOT EXISTS patient (
  id INTEGER PRIMARY KEY AUTOINCREMENT,
  first_name TEXT NOT NULL,
  last_name TEXT NOT NULL,
  birth_date TEXT,
  sex TEXT CHECK(sex IN ('M','F','O')),
  phone TEXT,
  email TEXT,
  address TEXT,
  insurance_info TEXT,
  emergency_contact TEXT,
  referring_doctor TEXT,
  notes TEXT,
  status TEXT NOT NULL DEFAULT 'active' CHECK(status IN ('active','archived')),
  created_at TEXT NOT NULL DEFAULT (datetime('now')),
  updated_at TEXT NOT NULL DEFAULT (datetime('now')),
  deleted_at TEXT
);
CREATE INDEX IF NOT EXISTS idx_patient_name ON patient(last_name, first_name);
CREATE INDEX IF NOT EXISTS idx_patient_phone ON patient(phone);
CREATE INDEX IF NOT EXISTS idx_patient_status ON patient(status);

CREATE TABLE IF NOT EXISTS visit (
  id INTEGER PRIMARY KEY AUTOINCREMENT,
  patient_id INTEGER NOT NULL REFERENCES patient(id),
  visit_date TEXT NOT NULL,
  doctor TEXT,
  reason TEXT,
  symptoms TEXT,
  diagnosis TEXT,
  treatment_plan TEXT,
  notes TEXT,
  follow_up_date TEXT,
  created_at TEXT NOT NULL DEFAULT (datetime('now')),
  updated_at TEXT NOT NULL DEFAULT (datetime('now'))
);
CREATE INDEX IF NOT EXISTS idx_visit_patient ON visit(patient_id);
CREATE INDEX IF NOT EXISTS idx_visit_date ON visit(visit_date);

CREATE TABLE IF NOT EXISTS procedure_record (
  id INTEGER PRIMARY KEY AUTOINCREMENT,
  patient_id INTEGER NOT NULL REFERENCES patient(id),
  visit_id INTEGER REFERENCES visit(id),
  procedure_type TEXT NOT NULL CHECK(procedure_type IN ('gastroscopy','colonoscopy','rectoscopy','other')),
  procedure_date TEXT NOT NULL,
  indication TEXT,
  preparation_quality TEXT,
  sedation TEXT,
  findings TEXT,
  biopsy_taken INTEGER NOT NULL DEFAULT 0,
  complications TEXT,
  conclusion TEXT,
  report_file TEXT,
  created_at TEXT NOT NULL DEFAULT (datetime('now')),
  updated_at TEXT NOT NULL DEFAULT (datetime('now'))
);
CREATE INDEX IF NOT EXISTS idx_procedure_patient ON procedure_record(patient_id);
CREATE INDEX IF NOT EXISTS idx_procedure_date ON procedure_record(procedure_date);

CREATE TABLE IF NOT EXISTS lab_result (
  id INTEGER PRIMARY KEY AUTOINCREMENT,
  patient_id INTEGER NOT NULL REFERENCES patient(id),
  visit_id INTEGER REFERENCES visit(id),
  test_type TEXT NOT NULL,
  result_summary TEXT,
  attachment_file TEXT,
  result_date TEXT NOT NULL,
  created_at TEXT NOT NULL DEFAULT (datetime('now')),
  updated_at TEXT NOT NULL DEFAULT (datetime('now'))
);
CREATE INDEX IF NOT EXISTS idx_lab_patient ON lab_result(patient_id);

CREATE TABLE IF NOT EXISTS medication (
  id INTEGER PRIMARY KEY AUTOINCREMENT,
  patient_id INTEGER NOT NULL REFERENCES patient(id),
  drug_name TEXT NOT NULL,
  dosage TEXT,
  frequency TEXT,
  start_date TEXT,
  end_date TEXT,
  adherence TEXT,
  side_effects TEXT,
  notes TEXT,
  created_at TEXT NOT NULL DEFAULT (datetime('now')),
  updated_at TEXT NOT NULL DEFAULT (datetime('now'))
);
CREATE INDEX IF NOT EXISTS idx_med_patient ON medication(patient_id);

CREATE TABLE IF NOT EXISTS document (
  id INTEGER PRIMARY KEY AUTOINCREMENT,
  patient_id INTEGER NOT NULL REFERENCES patient(id),
  visit_id INTEGER REFERENCES visit(id),
  procedure_id INTEGER REFERENCES procedure_record(id),
  file_name TEXT NOT NULL,
  file_path TEXT NOT NULL,
  file_type TEXT,
  file_size INTEGER,
  mime_type TEXT,
  description TEXT,
  created_at TEXT NOT NULL DEFAULT (datetime('now'))
);
CREATE INDEX IF NOT EXISTS idx_doc_patient ON document(patient_id);

CREATE TABLE IF NOT EXISTS backup_record (
  id INTEGER PRIMARY KEY AUTOINCREMENT,
  backup_date TEXT NOT NULL DEFAULT (datetime('now')),
  backup_type TEXT NOT NULL CHECK(backup_type IN ('full','patient','documents')),
  file_name TEXT NOT NULL,
  file_size INTEGER,
  created_by TEXT,
  restore_test_status TEXT,
  notes TEXT
);

CREATE TABLE IF NOT EXISTS ai_consultation_draft (
  id INTEGER PRIMARY KEY AUTOINCREMENT,
  patient_id INTEGER NOT NULL REFERENCES patient(id),
  visit_id INTEGER REFERENCES visit(id),
  input_text TEXT NOT NULL,
  structured_output TEXT,
  suggestions TEXT,
  validated_by_doctor INTEGER NOT NULL DEFAULT 0,
  created_at TEXT NOT NULL DEFAULT (datetime('now'))
);
CREATE INDEX IF NOT EXISTS idx_ai_patient ON ai_consultation_draft(patient_id);

CREATE TABLE IF NOT EXISTS audit_log (
  id INTEGER PRIMARY KEY AUTOINCREMENT,
  table_name TEXT NOT NULL,
  record_id INTEGER NOT NULL,
  action TEXT NOT NULL CHECK(action IN ('create','update','delete','restore')),
  old_values TEXT,
  new_values TEXT,
  timestamp TEXT NOT NULL DEFAULT (datetime('now'))
);
CREATE INDEX IF NOT EXISTS idx_audit_table ON audit_log(table_name, record_id);
`;

// All migrations in order. Add new entries here for future schema changes.
const MIGRATIONS: { name: string; sql: string }[] = [
  { name: '001-initial', sql: MIGRATION_001_INITIAL },
];

// ─── Public API ─────────────────────────────────────────────────────────────

/**
 * Initialise the SQLite database.
 * Call this once during app startup (in app.whenReady).
 *
 * @param userDataPath - Typically `app.getPath('userData')`
 */
export function initDatabase(userDataPath: string): void {
  const dbPath = path.join(userDataPath, 'cabinet.db');

  // Ensure the directory exists (it normally does, but just in case)
  fs.mkdirSync(userDataPath, { recursive: true });

  db = new Database(dbPath);

  // Performance: enable WAL mode + foreign keys
  db.pragma('journal_mode = WAL');
  db.pragma('foreign_keys = ON');

  // Run migrations
  runMigrations(db);

  console.log(`[DB] Database opened at ${dbPath}`);
}

/**
 * Returns the active Database instance.
 * Throws if initDatabase() has not been called yet.
 */
export function getDb(): Database.Database {
  if (!db) {
    throw new Error(
      'Database not initialised. Call initDatabase() before getDb().'
    );
  }
  return db;
}

// ─── Migration runner ───────────────────────────────────────────────────────

function runMigrations(database: Database.Database): void {
  // Create the internal migrations tracking table
  database.exec(`
    CREATE TABLE IF NOT EXISTS _migrations (
      id   INTEGER PRIMARY KEY AUTOINCREMENT,
      name TEXT NOT NULL UNIQUE,
      applied_at TEXT NOT NULL DEFAULT (datetime('now'))
    );
  `);

  const applied = new Set(
    database
      .prepare('SELECT name FROM _migrations')
      .all()
      .map((row: any) => row.name as string)
  );

  for (const migration of MIGRATIONS) {
    if (applied.has(migration.name)) {
      continue;
    }

    console.log(`[DB] Applying migration: ${migration.name}`);

    const applyMigration = database.transaction(() => {
      database.exec(migration.sql);
      database
        .prepare('INSERT INTO _migrations (name) VALUES (?)')
        .run(migration.name);
    });

    applyMigration();
  }
}
