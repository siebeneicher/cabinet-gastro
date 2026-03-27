import {
  Component,
  Input,
  Output,
  EventEmitter,
  OnChanges,
  SimpleChanges,
  signal,
} from '@angular/core';
import { CommonModule } from '@angular/common';
import {
  ReactiveFormsModule,
  FormBuilder,
  FormGroup,
  Validators,
} from '@angular/forms';
import { MatFormFieldModule } from '@angular/material/form-field';
import { MatInputModule } from '@angular/material/input';
import { MatSelectModule } from '@angular/material/select';
import { MatDatepickerModule } from '@angular/material/datepicker';
import { MatNativeDateModule } from '@angular/material/core';
import { MatButtonModule } from '@angular/material/button';
import { MatIconModule } from '@angular/material/icon';
import { MatProgressBarModule } from '@angular/material/progress-bar';

import { Patient, CreatePatientData } from '../../../shared/models/index';
import { TranslatePipe } from '../../../shared/pipes/translate.pipe';
import { PatientsService } from '../patients.service';

@Component({
  selector: 'app-patient-form',
  standalone: true,
  imports: [
    CommonModule,
    ReactiveFormsModule,
    MatFormFieldModule,
    MatInputModule,
    MatSelectModule,
    MatDatepickerModule,
    MatNativeDateModule,
    MatButtonModule,
    MatIconModule,
    MatProgressBarModule,
    TranslatePipe,
  ],
  template: `
    @if (saving()) {
      <mat-progress-bar mode="indeterminate"></mat-progress-bar>
    }

    <form [formGroup]="form" (ngSubmit)="onSubmit()" class="patient-form">
      <div class="form-row">
        <mat-form-field appearance="outline" class="form-field">
          <mat-label>{{ 'form.lastName' | t }}</mat-label>
          <input matInput formControlName="last_name" autocomplete="off">
          @if (form.get('last_name')?.hasError('required') && form.get('last_name')?.touched) {
            <mat-error>{{ 'form.lastNameRequired' | t }}</mat-error>
          }
        </mat-form-field>

        <mat-form-field appearance="outline" class="form-field">
          <mat-label>{{ 'form.firstName' | t }}</mat-label>
          <input matInput formControlName="first_name" autocomplete="off">
          @if (form.get('first_name')?.hasError('required') && form.get('first_name')?.touched) {
            <mat-error>{{ 'form.firstNameRequired' | t }}</mat-error>
          }
        </mat-form-field>
      </div>

      <div class="form-row">
        <mat-form-field appearance="outline" class="form-field">
          <mat-label>{{ 'form.birthDate' | t }}</mat-label>
          <input matInput [matDatepicker]="dobPicker" formControlName="birth_date">
          <mat-datepicker-toggle matIconSuffix [for]="dobPicker"></mat-datepicker-toggle>
          <mat-datepicker #dobPicker></mat-datepicker>
        </mat-form-field>

        <mat-form-field appearance="outline" class="form-field">
          <mat-label>{{ 'form.sex' | t }}</mat-label>
          <mat-select formControlName="sex">
            <mat-option [value]="null">{{ 'form.sexNone' | t }}</mat-option>
            <mat-option value="M">{{ 'form.sexMale' | t }}</mat-option>
            <mat-option value="F">{{ 'form.sexFemale' | t }}</mat-option>
            <mat-option value="O">{{ 'form.sexOther' | t }}</mat-option>
          </mat-select>
        </mat-form-field>
      </div>

      <div class="form-row">
        <mat-form-field appearance="outline" class="form-field">
          <mat-label>{{ 'form.phone' | t }}</mat-label>
          <input matInput formControlName="phone" type="tel" autocomplete="off">
        </mat-form-field>

        <mat-form-field appearance="outline" class="form-field">
          <mat-label>{{ 'form.email' | t }}</mat-label>
          <input matInput formControlName="email" type="email" autocomplete="off">
        </mat-form-field>
      </div>

      <mat-form-field appearance="outline" class="form-field-full">
        <mat-label>{{ 'form.address' | t }}</mat-label>
        <textarea matInput formControlName="address" rows="2"></textarea>
      </mat-form-field>

      <mat-form-field appearance="outline" class="form-field-full">
        <mat-label>{{ 'form.insuranceInfo' | t }}</mat-label>
        <input matInput formControlName="insurance_info" autocomplete="off">
      </mat-form-field>

      <mat-form-field appearance="outline" class="form-field-full">
        <mat-label>{{ 'form.emergencyContact' | t }}</mat-label>
        <input matInput formControlName="emergency_contact" autocomplete="off">
      </mat-form-field>

      <mat-form-field appearance="outline" class="form-field-full">
        <mat-label>{{ 'form.referringDoctor' | t }}</mat-label>
        <input matInput formControlName="referring_doctor" autocomplete="off">
      </mat-form-field>

      <mat-form-field appearance="outline" class="form-field-full">
        <mat-label>{{ 'form.notes' | t }}</mat-label>
        <textarea matInput formControlName="notes" rows="3"></textarea>
      </mat-form-field>

      <div class="form-actions">
        <button mat-flat-button
                type="submit"
                [disabled]="form.invalid || saving()">
          <mat-icon>{{ patient ? 'save' : 'person_add' }}</mat-icon>
          {{ patient ? ('form.updatePatient' | t) : ('form.createPatient' | t) }}
        </button>
      </div>
    </form>
  `,
  styles: [`
    .patient-form { display: flex; flex-direction: column; gap: 4px; }
    .form-row { display: flex; gap: 12px; }
    .form-row .form-field { flex: 1; }
    .form-field-full { width: 100%; }
    .form-actions { display: flex; justify-content: flex-end; padding-top: 8px; }
    .form-actions button mat-icon { margin-right: 4px; }
  `],
})
export class PatientFormComponent implements OnChanges {
  @Input() patient: Patient | null = null;
  @Output() saved = new EventEmitter<Patient>();

  saving = signal(false);
  form!: FormGroup;

  constructor(
    private fb: FormBuilder,
    private patientsService: PatientsService,
  ) {
    this.buildForm();
  }

  ngOnChanges(changes: SimpleChanges): void {
    if (changes['patient']) {
      this.patchForm();
    }
  }

  private buildForm(): void {
    this.form = this.fb.group({
      first_name: ['', Validators.required],
      last_name: ['', Validators.required],
      birth_date: [null as Date | null],
      sex: [null as string | null],
      phone: [''],
      email: [''],
      address: [''],
      insurance_info: [''],
      emergency_contact: [''],
      referring_doctor: [''],
      notes: [''],
    });
  }

  private patchForm(): void {
    if (this.patient) {
      this.form.patchValue({
        first_name: this.patient.first_name,
        last_name: this.patient.last_name,
        birth_date: this.patient.birth_date ? new Date(this.patient.birth_date) : null,
        sex: this.patient.sex,
        phone: this.patient.phone ?? '',
        email: this.patient.email ?? '',
        address: this.patient.address ?? '',
        insurance_info: this.patient.insurance_info ?? '',
        emergency_contact: this.patient.emergency_contact ?? '',
        referring_doctor: this.patient.referring_doctor ?? '',
        notes: this.patient.notes ?? '',
      });
    } else {
      this.form.reset();
    }
  }

  async onSubmit(): Promise<void> {
    if (this.form.invalid) return;

    this.saving.set(true);
    try {
      const raw = this.form.getRawValue();
      const data: CreatePatientData = {
        first_name: raw.first_name.trim(),
        last_name: raw.last_name.trim(),
        birth_date: raw.birth_date ? this.toISODateString(raw.birth_date) : null,
        sex: raw.sex || null,
        phone: raw.phone?.trim() || null,
        email: raw.email?.trim() || null,
        address: raw.address?.trim() || null,
        insurance_info: raw.insurance_info?.trim() || null,
        emergency_contact: raw.emergency_contact?.trim() || null,
        referring_doctor: raw.referring_doctor?.trim() || null,
        notes: raw.notes?.trim() || null,
      };

      let result: Patient;
      if (this.patient) {
        result = await this.patientsService.updatePatient(this.patient.id, data);
      } else {
        result = await this.patientsService.createPatient(data);
      }

      this.saved.emit(result);
      if (!this.patient) {
        this.form.reset();
      }
    } catch (err) {
      console.error('Failed to save patient:', err);
    } finally {
      this.saving.set(false);
    }
  }

  private toISODateString(date: Date): string {
    const y = date.getFullYear();
    const m = String(date.getMonth() + 1).padStart(2, '0');
    const d = String(date.getDate()).padStart(2, '0');
    return `${y}-${m}-${d}`;
  }
}
