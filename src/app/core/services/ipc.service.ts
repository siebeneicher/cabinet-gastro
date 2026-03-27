import { Injectable } from '@angular/core';

/**
 * Typed window extension for Electron IPC bridge.
 * The preload script exposes `window.electronAPI` with invoke/on methods.
 */
interface ElectronAPI {
  invoke(channel: string, data?: unknown): Promise<unknown>;
  on(channel: string, callback: (...args: unknown[]) => void): () => void;
}

declare global {
  interface Window {
    electronAPI?: ElectronAPI;
  }
}

@Injectable({ providedIn: 'root' })
export class IpcService {

  private get api(): ElectronAPI | undefined {
    return window.electronAPI;
  }

  /**
   * Whether the app is running inside Electron with the IPC bridge available.
   */
  get isElectron(): boolean {
    return !!this.api;
  }

  /**
   * Invoke an IPC channel on the main process and return the result.
   * Falls back to a rejected promise when running in a regular browser.
   */
  async invoke<T>(channel: string, data?: unknown): Promise<T> {
    if (!this.api) {
      console.warn(`[IpcService] electronAPI not available. Channel: "${channel}" called in browser mode.`);
      return Promise.reject(new Error(`electronAPI not available (channel: ${channel})`));
    }
    return this.api.invoke(channel, data) as Promise<T>;
  }

  /**
   * Listen to an IPC channel from the main process.
   * Returns an unsubscribe function.
   * In browser mode returns a no-op unsubscribe.
   */
  on(channel: string, callback: (...args: unknown[]) => void): () => void {
    if (!this.api) {
      console.warn(`[IpcService] electronAPI not available. Listener for "${channel}" not registered.`);
      return () => { /* no-op */ };
    }
    return this.api.on(channel, callback);
  }
}
