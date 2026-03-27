import { Injectable, signal, computed } from '@angular/core';
import { IpcService } from '../../core/services/ipc.service';
import {
  Patient,
  CreatePatientData,
  PaginatedResult,
  AuditLog,
  SearchFilters,
} from '../../shared/models/index';

@Injectable({ providedIn: 'root' })
export class PatientsService {

  // ── State signals ──────────────────────────────────────────────────
  readonly patients = signal<Patient[]>([]);
  readonly loading = signal(false);
  readonly total = signal(0);
  readonly currentPage = signal(0);
  readonly pageSize = signal(25);

  /** Kept internally so we can re-fetch with the same filters after mutations. */
  private lastFilters: SearchFilters = {};

  constructor(private ipc: IpcService) {}

  // ── List / Search ──────────────────────────────────────────────────
  async loadPatients(params?: SearchFilters): Promise<void> {
    if (params) {
      this.lastFilters = { ...params };
    }

    const filters: SearchFilters = {
      ...this.lastFilters,
      page: this.lastFilters.page ?? this.currentPage() + 1,
      limit: this.lastFilters.limit ?? this.pageSize(),
    };

    this.loading.set(true);
    try {
      const result = await this.ipc.invoke<PaginatedResult<Patient>>(
        'patient:list',
        filters,
      );
      this.patients.set(result.data);
      this.total.set(result.total);
    } finally {
      this.loading.set(false);
    }
  }

  // ── Single Patient ─────────────────────────────────────────────────
  async getPatient(id: number): Promise<Patient> {
    return this.ipc.invoke<Patient>('patient:get', id);
  }

  // ── Create ─────────────────────────────────────────────────────────
  async createPatient(data: CreatePatientData): Promise<Patient> {
    const patient = await this.ipc.invoke<Patient>('patient:create', data);
    await this.loadPatients();
    return patient;
  }

  // ── Update ─────────────────────────────────────────────────────────
  /**
   * Sends `{ id, ...data }` as a single object because the preload bridge
   * only forwards one argument to `ipcRenderer.invoke`.
   */
  async updatePatient(id: number, data: Partial<CreatePatientData>): Promise<Patient> {
    const patient = await this.ipc.invoke<Patient>('patient:update', { id, ...data });
    await this.loadPatients();
    return patient;
  }

  // ── Archive / Restore ──────────────────────────────────────────────
  async archivePatient(id: number): Promise<void> {
    await this.ipc.invoke<{ success: boolean }>('patient:archive', id);
    await this.loadPatients();
  }

  async restorePatient(id: number): Promise<void> {
    await this.ipc.invoke<{ success: boolean }>('patient:restore', id);
    await this.loadPatients();
  }

  // ── History / Audit ────────────────────────────────────────────────
  async getHistory(id: number): Promise<AuditLog[]> {
    return this.ipc.invoke<AuditLog[]>('patient:history', id);
  }

  // ── Stats ──────────────────────────────────────────────────────────
  async getStats(): Promise<{ totalActive: number; totalArchived: number }> {
    return this.ipc.invoke<{ totalActive: number; totalArchived: number }>(
      'patient:stats',
    );
  }
}
