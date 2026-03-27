import { ipcMain, app } from 'electron';

export function registerAppIpc(): void {
  ipcMain.handle('app:get-version', async () => {
    return {
      version: app.getVersion(),
      electron: process.versions.electron,
      node: process.versions.node,
    };
  });
}
