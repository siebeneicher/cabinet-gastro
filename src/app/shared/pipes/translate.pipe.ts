import { Pipe, PipeTransform } from '@angular/core';
import { TranslateService } from '../../core/i18n/translate.service';

/**
 * Pure pipe that resolves a translation key.
 * Because the pipe reads a signal (lang), Angular's change detection
 * re-evaluates it automatically when the language changes.
 *
 * Usage:
 *   {{ 'nav.dashboard' | t }}
 *   {{ 'dialog.archiveMessage' | t:{ name: patientName } }}
 */
@Pipe({ name: 't', standalone: true, pure: false })
export class TranslatePipe implements PipeTransform {
  constructor(private ts: TranslateService) {}

  transform(key: string, params?: Record<string, string | number>): string {
    // Reading ts.lang() inside transform ensures Angular re-runs this
    // pipe whenever the language signal changes (since pipe is impure).
    return this.ts.t(key, params);
  }
}
