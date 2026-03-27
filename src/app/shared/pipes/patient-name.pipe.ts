import { Pipe, PipeTransform } from '@angular/core';
import { Patient } from '../models/index';

/**
 * Formats a Patient object to "LastName, FirstName" display format.
 *
 * Usage:  {{ patient | patientName }}
 */
@Pipe({
  name: 'patientName',
  standalone: true,
})
export class PatientNamePipe implements PipeTransform {

  transform(value: Patient | null | undefined): string {
    if (!value) {
      return '';
    }
    const last = (value.last_name || '').trim();
    const first = (value.first_name || '').trim();

    if (last && first) {
      return `${last}, ${first}`;
    }
    return last || first || '';
  }
}
