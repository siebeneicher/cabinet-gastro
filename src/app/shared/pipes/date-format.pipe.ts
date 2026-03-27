import { Pipe, PipeTransform } from '@angular/core';

/**
 * Formats an ISO date string (e.g. "2025-06-15" or "2025-06-15T10:30:00Z")
 * into a locale-aware display string.
 *
 * Usage:  {{ isoDate | dateFormat }}           -> locale default (short date)
 *         {{ isoDate | dateFormat:'long' }}    -> long date format
 */
@Pipe({
  name: 'dateFormat',
  standalone: true,
})
export class DateFormatPipe implements PipeTransform {

  transform(value: string | null | undefined, format: 'short' | 'medium' | 'long' = 'medium'): string {
    if (!value) {
      return '';
    }

    const date = new Date(value);
    if (isNaN(date.getTime())) {
      return value; // return original string if not parseable
    }

    const options = this.getOptions(format);
    return date.toLocaleDateString(undefined, options);
  }

  private getOptions(format: 'short' | 'medium' | 'long'): Intl.DateTimeFormatOptions {
    switch (format) {
      case 'short':
        return { year: 'numeric', month: '2-digit', day: '2-digit' };
      case 'medium':
        return { year: 'numeric', month: 'short', day: 'numeric' };
      case 'long':
        return { year: 'numeric', month: 'long', day: 'numeric', weekday: 'long' };
    }
  }
}
