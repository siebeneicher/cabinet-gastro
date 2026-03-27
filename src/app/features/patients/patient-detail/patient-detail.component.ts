import { Component, OnInit, signal, computed, Input } from '@angular/core';
import { CommonModule } from '@angular/common';
import { Router } from '@angular/router';
import { MatCardModule } from '@angular/material/card';
import { MatTabsModule } from '@angular/material/tabs';
import { MatButtonModule } from '@angular/material/button';
import { MatIconModule } from '@angular/material/icon';
import { MatChipsModule } from '@angular/material/chips';
import { MatProgressBarModule } from '@angular/material/progress-bar';
import { MatProgressSpinnerModule } from '@angular/material/progress-spinner';
import { MatDividerModule } from '@angular/material/divider';
import { MatTableModule } from '@angular/material/table';
import { MatTooltipModule } from '@angular/material/tooltip';
import { MatDialog } from '@angular/material/dialog';

import { Patient, AuditLog } from '../../../shared/models/index';
import { DateFormatPipe } from '../../../shared/pipes/date-format.pipe';
import { TranslateService } from '../../../core/i18n/translate.service';
import { TranslatePipe } from '../../../shared/pipes/translate.pipe';
import { PatientsService } from '../patients.service';
import { OverlayPanelComponent } from '../../../shared/components/overlay-panel/overlay-panel.component';
import {
  ConfirmDialogComponent,
  ConfirmDialogData,
} from '../../../shared/components/confirm-dialog/confirm-dialog.component';
import { PatientFormComponent } from '../patient-form/patient-form.component';

@Component({
  selector: 'app-patient-detail',
  standalone: true,
  imports: [
    CommonModule,
    MatCardModule,
    MatTabsModule,
    MatButtonModule,
    MatIconModule,
    MatChipsModule,
    MatProgressBarModule,
    MatProgressSpinnerModule,
    MatDividerModule,
    MatTableModule,
    MatTooltipModule,
    DateFormatPipe,
    TranslatePipe,
    OverlayPanelComponent,
    PatientFormComponent,
  ],
  template: `
    @if (loading()) {
      <div class="loading-container">
        <mat-spinner diameter="48"></mat-spinner>
      </div>
    } @else if (patient()) {
      <div class="detail-container">
        <div class="detail-header">
          <button mat-icon-button (click)="goBack()" [matTooltip]="'detail.backToPatients' | t">
            <mat-icon>arrow_back</mat-icon>
          </button>
          <div class="header-info">
            <h1 class="patient-name">{{ patient()!.last_name }}, {{ patient()!.first_name }}</h1>
            <span class="status-chip" [class.archived]="patient()!.status === 'archived'">
              {{ patient()!.status === 'active' ? ts.t('patients.statusActive') : ts.t('patients.statusArchived') }}
            </span>
          </div>
          <span class="spacer"></span>
          <div class="header-actions">
            <button mat-stroked-button (click)="openEditPanel()">
              <mat-icon>edit</mat-icon>
              {{ 'patients.edit' | t }}
            </button>
            @if (patient()!.status === 'active') {
              <button mat-stroked-button (click)="confirmArchive()">
                <mat-icon>archive</mat-icon>
                {{ 'patients.archive' | t }}
              </button>
            } @else {
              <button mat-stroked-button (click)="confirmRestore()">
                <mat-icon>unarchive</mat-icon>
                {{ 'patients.restore' | t }}
              </button>
            }
          </div>
        </div>

        <mat-tab-group animationDuration="200ms" (selectedIndexChange)="onTabChange($event)">
          <mat-tab [label]="ts.t('detail.tabProfile')">
            <div class="tab-content">
              <mat-card class="info-card">
                <mat-card-header>
                  <mat-card-title>{{ 'detail.demographics' | t }}</mat-card-title>
                </mat-card-header>
                <mat-card-content>
                  <div class="info-grid">
                    <div class="info-item">
                      <span class="info-label">{{ 'form.birthDate' | t }}</span>
                      <span class="info-value">{{ patient()!.birth_date | dateFormat:'medium' }}</span>
                    </div>
                    <div class="info-item">
                      <span class="info-label">{{ 'form.sex' | t }}</span>
                      <span class="info-value">{{ sexLabel() }}</span>
                    </div>
                    <div class="info-item">
                      <span class="info-label">{{ 'detail.patientId' | t }}</span>
                      <span class="info-value">#{{ patient()!.id }}</span>
                    </div>
                    <div class="info-item">
                      <span class="info-label">{{ 'detail.recordCreated' | t }}</span>
                      <span class="info-value">{{ patient()!.created_at | dateFormat:'medium' }}</span>
                    </div>
                  </div>
                </mat-card-content>
              </mat-card>

              <mat-card class="info-card">
                <mat-card-header>
                  <mat-card-title>{{ 'detail.contactInfo' | t }}</mat-card-title>
                </mat-card-header>
                <mat-card-content>
                  <div class="info-grid">
                    <div class="info-item">
                      <span class="info-label">{{ 'form.phone' | t }}</span>
                      <span class="info-value">{{ patient()!.phone || '---' }}</span>
                    </div>
                    <div class="info-item">
                      <span class="info-label">{{ 'form.email' | t }}</span>
                      <span class="info-value">{{ patient()!.email || '---' }}</span>
                    </div>
                    <div class="info-item full-width">
                      <span class="info-label">{{ 'form.address' | t }}</span>
                      <span class="info-value">{{ patient()!.address || '---' }}</span>
                    </div>
                    <div class="info-item">
                      <span class="info-label">{{ 'form.emergencyContact' | t }}</span>
                      <span class="info-value">{{ patient()!.emergency_contact || '---' }}</span>
                    </div>
                  </div>
                </mat-card-content>
              </mat-card>

              <mat-card class="info-card">
                <mat-card-header>
                  <mat-card-title>{{ 'detail.medicalInfo' | t }}</mat-card-title>
                </mat-card-header>
                <mat-card-content>
                  <div class="info-grid">
                    <div class="info-item">
                      <span class="info-label">{{ 'form.insuranceInfo' | t }}</span>
                      <span class="info-value">{{ patient()!.insurance_info || '---' }}</span>
                    </div>
                    <div class="info-item">
                      <span class="info-label">{{ 'form.referringDoctor' | t }}</span>
                      <span class="info-value">{{ patient()!.referring_doctor || '---' }}</span>
                    </div>
                    <div class="info-item full-width">
                      <span class="info-label">{{ 'form.notes' | t }}</span>
                      <span class="info-value notes-value">{{ patient()!.notes || '---' }}</span>
                    </div>
                  </div>
                </mat-card-content>
              </mat-card>
            </div>
          </mat-tab>

          <mat-tab [label]="ts.t('detail.tabConsultations')">
            <div class="tab-content stub-tab">
              <mat-icon class="stub-icon">event_note</mat-icon>
              <p class="stub-text">{{ 'detail.tabConsultations' | t }} — {{ 'detail.comingSoon' | t }}</p>
            </div>
          </mat-tab>

          <mat-tab [label]="ts.t('detail.tabProcedures')">
            <div class="tab-content stub-tab">
              <mat-icon class="stub-icon">medical_services</mat-icon>
              <p class="stub-text">{{ 'detail.tabProcedures' | t }} — {{ 'detail.comingSoon' | t }}</p>
            </div>
          </mat-tab>

          <mat-tab [label]="ts.t('detail.tabLabResults')">
            <div class="tab-content stub-tab">
              <mat-icon class="stub-icon">biotech</mat-icon>
              <p class="stub-text">{{ 'detail.tabLabResults' | t }} — {{ 'detail.comingSoon' | t }}</p>
            </div>
          </mat-tab>

          <mat-tab [label]="ts.t('detail.tabMedications')">
            <div class="tab-content stub-tab">
              <mat-icon class="stub-icon">medication</mat-icon>
              <p class="stub-text">{{ 'detail.tabMedications' | t }} — {{ 'detail.comingSoon' | t }}</p>
            </div>
          </mat-tab>

          <mat-tab [label]="ts.t('detail.tabHistory')">
            <div class="tab-content">
              @if (historyLoading()) {
                <div class="loading-container-sm">
                  <mat-spinner diameter="32"></mat-spinner>
                </div>
              } @else if (history().length === 0) {
                <div class="stub-tab">
                  <mat-icon class="stub-icon">history</mat-icon>
                  <p class="stub-text">{{ 'history.noRecords' | t }}</p>
                </div>
              } @else {
                <table mat-table [dataSource]="history()" class="history-table">
                  <ng-container matColumnDef="timestamp">
                    <th mat-header-cell *matHeaderCellDef>{{ 'history.colDate' | t }}</th>
                    <td mat-cell *matCellDef="let log">{{ log.timestamp | dateFormat:'medium' }}</td>
                  </ng-container>

                  <ng-container matColumnDef="action">
                    <th mat-header-cell *matHeaderCellDef>{{ 'history.colAction' | t }}</th>
                    <td mat-cell *matCellDef="let log">
                      <span class="action-chip" [attr.data-action]="log.action">
                        {{ log.action | titlecase }}
                      </span>
                    </td>
                  </ng-container>

                  <ng-container matColumnDef="details">
                    <th mat-header-cell *matHeaderCellDef>{{ 'history.colDetails' | t }}</th>
                    <td mat-cell *matCellDef="let log" class="details-cell">
                      {{ formatLogDetails(log) }}
                    </td>
                  </ng-container>

                  <tr mat-header-row *matHeaderRowDef="historyColumns"></tr>
                  <tr mat-row *matRowDef="let row; columns: historyColumns;"></tr>
                </table>
              }
            </div>
          </mat-tab>
        </mat-tab-group>
      </div>

      <app-overlay-panel [open]="panelOpen()" [width]="520" (closed)="onPanelClosed()">
        <span panelTitle>{{ 'patients.editPatient' | t }}</span>
        <app-patient-form
          [patient]="patient()"
          (saved)="onPatientSaved($event)">
        </app-patient-form>
      </app-overlay-panel>
    } @else {
      <div class="loading-container">
        <mat-icon class="error-icon">error_outline</mat-icon>
        <p>{{ 'detail.notFound' | t }}</p>
        <button mat-stroked-button (click)="goBack()">
          <mat-icon>arrow_back</mat-icon>
          {{ 'detail.backToList' | t }}
        </button>
      </div>
    }
  `,
  styles: [`
    .loading-container { display: flex; flex-direction: column; align-items: center; justify-content: center; min-height: 300px; gap: 16px; color: var(--mat-sys-on-surface-variant, #666); }
    .loading-container-sm { display: flex; justify-content: center; padding: 48px; }
    .error-icon { font-size: 48px; width: 48px; height: 48px; opacity: 0.5; }

    .detail-container { padding: 24px; display: flex; flex-direction: column; gap: 16px; }
    .detail-header { display: flex; align-items: center; gap: 12px; }
    .header-info { display: flex; align-items: center; gap: 12px; }
    .patient-name { font-size: 24px; font-weight: 500; margin: 0; color: var(--mat-sys-on-surface, #1c1b1f); }
    .status-chip { font-size: 12px; font-weight: 500; padding: 3px 10px; border-radius: 12px; background: var(--mat-sys-primary-container, rgba(0, 120, 212, 0.1)); color: var(--mat-sys-on-primary-container, #0078d4); }
    .status-chip.archived { background: var(--mat-sys-error-container, rgba(186, 26, 26, 0.1)); color: var(--mat-sys-on-error-container, #ba1a1a); }
    .spacer { flex: 1 1 auto; }
    .header-actions { display: flex; gap: 8px; }
    .header-actions button mat-icon { margin-right: 4px; }

    .tab-content { padding: 24px 0; display: flex; flex-direction: column; gap: 16px; }
    .info-card { padding: 8px; }
    .info-grid { display: grid; grid-template-columns: repeat(auto-fill, minmax(240px, 1fr)); gap: 20px; padding-top: 8px; }
    .info-item { display: flex; flex-direction: column; gap: 2px; }
    .info-item.full-width { grid-column: 1 / -1; }
    .info-label { font-size: 12px; font-weight: 500; text-transform: uppercase; letter-spacing: 0.5px; color: var(--mat-sys-on-surface-variant, #666); }
    .info-value { font-size: 14px; color: var(--mat-sys-on-surface, #1c1b1f); }
    .notes-value { white-space: pre-wrap; }

    .stub-tab { display: flex; flex-direction: column; align-items: center; justify-content: center; padding: 64px 24px; color: var(--mat-sys-on-surface-variant, #666); }
    .stub-icon { font-size: 48px; width: 48px; height: 48px; opacity: 0.4; margin-bottom: 12px; }
    .stub-text { font-size: 15px; font-weight: 500; margin: 0; }

    .history-table { width: 100%; }
    .action-chip { font-size: 12px; font-weight: 500; padding: 2px 8px; border-radius: 8px; background: var(--mat-sys-surface-variant, rgba(0,0,0,0.06)); }
    .action-chip[data-action="create"] { background: rgba(46, 125, 50, 0.1); color: #2e7d32; }
    .action-chip[data-action="update"] { background: rgba(0, 120, 212, 0.1); color: #0078d4; }
    .action-chip[data-action="delete"] { background: rgba(186, 26, 26, 0.1); color: #ba1a1a; }
    .action-chip[data-action="restore"] { background: rgba(156, 39, 176, 0.1); color: #7b1fa2; }
    .details-cell { max-width: 400px; white-space: nowrap; overflow: hidden; text-overflow: ellipsis; font-size: 13px; color: var(--mat-sys-on-surface-variant, #666); }
  `],
})
export class PatientDetailComponent implements OnInit {
  @Input() id!: string;

  readonly patient = signal<Patient | null>(null);
  readonly loading = signal(true);
  readonly panelOpen = signal(false);
  readonly history = signal<AuditLog[]>([]);
  readonly historyLoading = signal(false);

  readonly historyColumns = ['timestamp', 'action', 'details'];

  readonly sexLabel = computed(() => {
    const p = this.patient();
    if (!p?.sex) return '---';
    switch (p.sex) {
      case 'M': return this.ts.t('form.sexMale');
      case 'F': return this.ts.t('form.sexFemale');
      case 'O': return this.ts.t('form.sexOther');
      default: return '---';
    }
  });

  constructor(
    private patientsService: PatientsService,
    private router: Router,
    private dialog: MatDialog,
    public ts: TranslateService,
  ) {}

  ngOnInit(): void {
    this.loadPatient();
  }

  private async loadPatient(): Promise<void> {
    const numericId = Number(this.id);
    if (isNaN(numericId)) {
      this.loading.set(false);
      return;
    }
    this.loading.set(true);
    try {
      const p = await this.patientsService.getPatient(numericId);
      this.patient.set(p);
    } catch {
      this.patient.set(null);
    } finally {
      this.loading.set(false);
    }
  }

  private async loadHistory(): Promise<void> {
    const p = this.patient();
    if (!p) return;
    this.historyLoading.set(true);
    try {
      const logs = await this.patientsService.getHistory(p.id);
      this.history.set(logs);
    } catch {
      this.history.set([]);
    } finally {
      this.historyLoading.set(false);
    }
  }

  onTabChange(index: number): void {
    if (index === 5 && this.history().length === 0) {
      this.loadHistory();
    }
  }

  goBack(): void {
    this.router.navigate(['/patients']);
  }

  openEditPanel(): void {
    this.panelOpen.set(true);
  }

  onPanelClosed(): void {
    this.panelOpen.set(false);
  }

  async onPatientSaved(updated: Patient): Promise<void> {
    this.panelOpen.set(false);
    this.patient.set(updated);
    await this.loadPatient();
  }

  confirmArchive(): void {
    const p = this.patient()!;
    const name = `${p.last_name}, ${p.first_name}`;
    const ref = this.dialog.open(ConfirmDialogComponent, {
      data: {
        title: this.ts.t('dialog.archiveTitle'),
        message: this.ts.t('dialog.archiveMessage', { name }),
        confirmText: this.ts.t('dialog.archiveConfirm'),
      } as ConfirmDialogData,
    });
    ref.afterClosed().subscribe(async (confirmed) => {
      if (confirmed) {
        await this.patientsService.archivePatient(p.id);
        await this.loadPatient();
      }
    });
  }

  confirmRestore(): void {
    const p = this.patient()!;
    const name = `${p.last_name}, ${p.first_name}`;
    const ref = this.dialog.open(ConfirmDialogComponent, {
      data: {
        title: this.ts.t('dialog.restoreTitle'),
        message: this.ts.t('dialog.restoreMessage', { name }),
        confirmText: this.ts.t('dialog.restoreConfirm'),
      } as ConfirmDialogData,
    });
    ref.afterClosed().subscribe(async (confirmed) => {
      if (confirmed) {
        await this.patientsService.restorePatient(p.id);
        await this.loadPatient();
      }
    });
  }

  formatLogDetails(log: AuditLog): string {
    if (log.action === 'create') return this.ts.t('history.created');
    if (log.action === 'delete') return this.ts.t('history.archived');
    if (log.action === 'restore') return this.ts.t('history.restored');

    if (log.old_values && log.new_values) {
      try {
        const oldVals = JSON.parse(log.old_values);
        const newVals = JSON.parse(log.new_values);
        const changedKeys = Object.keys(newVals).filter(
          (key) => JSON.stringify(oldVals[key]) !== JSON.stringify(newVals[key]),
        );
        if (changedKeys.length > 0) {
          const fields = changedKeys.map((k) => k.replace(/_/g, ' ')).join(', ');
          return this.ts.t('history.updated', { fields });
        }
      } catch { /* fall through */ }
    }
    return this.ts.t('history.updatedFallback');
  }
}
