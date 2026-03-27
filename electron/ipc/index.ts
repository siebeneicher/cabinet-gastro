import { registerPatientIpc } from './patient.ipc';
import { registerAppIpc } from './app.ipc';

/**
 * Register all IPC handlers.
 * Call once during app startup, after the database has been initialised.
 */
export function registerAllIpc(): void {
  registerPatientIpc();
  registerAppIpc();
}
