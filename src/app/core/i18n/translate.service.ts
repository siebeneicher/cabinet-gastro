import { Injectable, signal, computed } from '@angular/core';
import { FR } from './fr';
import { EN } from './en';

export type Lang = 'fr' | 'en';

const STORAGE_KEY = 'cabinet-lang';

const TRANSLATIONS: Record<Lang, Record<string, string>> = { fr: FR, en: EN };

@Injectable({ providedIn: 'root' })
export class TranslateService {
  /** Current language signal — components can react to changes. */
  readonly lang = signal<Lang>(this.loadLang());

  /** Human-readable label for the current language. */
  readonly langLabel = computed(() => (this.lang() === 'fr' ? 'FR' : 'EN'));

  /**
   * Translate a key, with optional interpolation params.
   * Usage: t('dialog.archiveMessage', { name: 'Dupont, Jean' })
   */
  t(key: string, params?: Record<string, string | number>): string {
    let text = TRANSLATIONS[this.lang()][key] ?? key;
    if (params) {
      for (const [k, v] of Object.entries(params)) {
        text = text.replace(new RegExp(`\\{${k}\\}`, 'g'), String(v));
      }
    }
    return text;
  }

  /** Switch language and persist. */
  setLang(lang: Lang): void {
    this.lang.set(lang);
    try {
      localStorage.setItem(STORAGE_KEY, lang);
    } catch { /* SSR / restricted env */ }
  }

  /** Toggle between fr and en. */
  toggle(): void {
    this.setLang(this.lang() === 'fr' ? 'en' : 'fr');
  }

  private loadLang(): Lang {
    try {
      const stored = localStorage.getItem(STORAGE_KEY);
      if (stored === 'en' || stored === 'fr') return stored;
    } catch { /* ignore */ }
    return 'fr'; // default
  }
}
