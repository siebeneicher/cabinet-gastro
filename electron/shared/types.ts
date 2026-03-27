// ─── Patient ────────────────────────────────────────────────────────────────

export interface Patient {
  id: number;
  first_name: string;
  last_name: string;
  birth_date: string | null;
  sex: 'M' | 'F' | 'O' | null;
  phone: string | null;
  email: string | null;
  address: string | null;
  insurance_info: string | null;
  emergency_contact: string | null;
  referring_doctor: string | null;
  notes: string | null;
  status: 'active' | 'archived';
  created_at: string;
  updated_at: string;
  deleted_at: string | null;
}

export interface CreatePatientData {
  first_name: string;
  last_name: string;
  birth_date?: string | null;
  sex?: 'M' | 'F' | 'O' | null;
  phone?: string | null;
  email?: string | null;
  address?: string | null;
  insurance_info?: string | null;
  emergency_contact?: string | null;
  referring_doctor?: string | null;
  notes?: string | null;
}

// ─── Visit ──────────────────────────────────────────────────────────────────

export interface Visit {
  id: number;
  patient_id: number;
  visit_date: string;
  doctor: string | null;
  reason: string | null;
  symptoms: string | null;
  diagnosis: string | null;
  treatment_plan: string | null;
  notes: string | null;
  follow_up_date: string | null;
  created_at: string;
  updated_at: string;
}

// ─── Procedure ──────────────────────────────────────────────────────────────

export interface Procedure {
  id: number;
  patient_id: number;
  visit_id: number | null;
  procedure_type: 'gastroscopy' | 'colonoscopy' | 'rectoscopy' | 'other';
  procedure_date: string;
  indication: string | null;
  preparation_quality: string | null;
  sedation: string | null;
  findings: string | null;
  biopsy_taken: number;
  complications: string | null;
  conclusion: string | null;
  report_file: string | null;
  created_at: string;
  updated_at: string;
}

// ─── Lab Result ─────────────────────────────────────────────────────────────

export interface LabResult {
  id: number;
  patient_id: number;
  visit_id: number | null;
  test_type: string;
  result_summary: string | null;
  attachment_file: string | null;
  result_date: string;
  created_at: string;
  updated_at: string;
}

// ─── Medication ─────────────────────────────────────────────────────────────

export interface Medication {
  id: number;
  patient_id: number;
  drug_name: string;
  dosage: string | null;
  frequency: string | null;
  start_date: string | null;
  end_date: string | null;
  adherence: string | null;
  side_effects: string | null;
  notes: string | null;
  created_at: string;
  updated_at: string;
}

// ─── Document ───────────────────────────────────────────────────────────────

export interface Document {
  id: number;
  patient_id: number;
  visit_id: number | null;
  procedure_id: number | null;
  file_name: string;
  file_path: string;
  file_type: string | null;
  file_size: number | null;
  mime_type: string | null;
  description: string | null;
  created_at: string;
}

// ─── Backup Record ──────────────────────────────────────────────────────────

export interface BackupRecord {
  id: number;
  backup_date: string;
  backup_type: 'full' | 'patient' | 'documents';
  file_name: string;
  file_size: number | null;
  created_by: string | null;
  restore_test_status: string | null;
  notes: string | null;
}

// ─── AI Consultation Draft ──────────────────────────────────────────────────

export interface AIConsultationDraft {
  id: number;
  patient_id: number;
  visit_id: number | null;
  input_text: string;
  structured_output: string | null;
  suggestions: string | null;
  validated_by_doctor: number;
  created_at: string;
}

// ─── Audit Log ──────────────────────────────────────────────────────────────

export interface AuditLog {
  id: number;
  table_name: string;
  record_id: number;
  action: 'create' | 'update' | 'delete' | 'restore';
  old_values: string | null;
  new_values: string | null;
  timestamp: string;
}

// ─── Generic helpers ────────────────────────────────────────────────────────

export interface PaginatedResult<T> {
  data: T[];
  total: number;
}

export interface SearchFilters {
  search?: string;
  status?: string;
  page?: number;
  limit?: number;
}

export interface SearchResults<T> {
  data: T[];
  total: number;
  page: number;
  limit: number;
}
