import { ipcMain } from 'electron';
import * as patientRepo from '../database/repositories/patient.repo';
import * as auditRepo from '../database/repositories/audit.repo';

export function registerPatientIpc(): void {
  // ── patient:list ────────────────────────────────────────────────────────
  ipcMain.handle(
    'patient:list',
    async (
      _event,
      params: { search?: string; status?: string; page?: number; limit?: number }
    ) => {
      try {
        return patientRepo.list(params ?? {});
      } catch (err: unknown) {
        return { error: (err as Error).message };
      }
    }
  );

  // ── patient:get ─────────────────────────────────────────────────────────
  ipcMain.handle('patient:get', async (_event, id: number) => {
    try {
      const patient = patientRepo.getById(id);
      if (!patient) {
        return { error: `Patient with id ${id} not found` };
      }
      return patient;
    } catch (err: unknown) {
      return { error: (err as Error).message };
    }
  });

  // ── patient:create ──────────────────────────────────────────────────────
  ipcMain.handle('patient:create', async (_event, data: Parameters<typeof patientRepo.create>[0]) => {
    try {
      return patientRepo.create(data);
    } catch (err: unknown) {
      return { error: (err as Error).message };
    }
  });

  // ── patient:update ──────────────────────────────────────────────────────
  // Frontend sends a single object { id, ...fields } via ipcRenderer.invoke
  ipcMain.handle(
    'patient:update',
    async (_event, payload: { id: number } & Partial<Parameters<typeof patientRepo.update>[1]>) => {
      try {
        const { id, ...data } = payload;
        return patientRepo.update(id, data);
      } catch (err: unknown) {
        return { error: (err as Error).message };
      }
    }
  );

  // ── patient:archive ─────────────────────────────────────────────────────
  ipcMain.handle('patient:archive', async (_event, id: number) => {
    try {
      patientRepo.archive(id);
      return { success: true };
    } catch (err: unknown) {
      return { error: (err as Error).message };
    }
  });

  // ── patient:restore ─────────────────────────────────────────────────────
  ipcMain.handle('patient:restore', async (_event, id: number) => {
    try {
      patientRepo.restore(id);
      return { success: true };
    } catch (err: unknown) {
      return { error: (err as Error).message };
    }
  });

  // ── patient:history ─────────────────────────────────────────────────────
  ipcMain.handle('patient:history', async (_event, id: number) => {
    try {
      return auditRepo.getByRecord('patient', id);
    } catch (err: unknown) {
      return { error: (err as Error).message };
    }
  });

  // ── patient:stats ───────────────────────────────────────────────────────
  ipcMain.handle('patient:stats', async () => {
    try {
      return patientRepo.getStats();
    } catch (err: unknown) {
      return { error: (err as Error).message };
    }
  });
}
