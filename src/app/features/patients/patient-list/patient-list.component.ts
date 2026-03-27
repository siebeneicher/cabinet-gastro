import { Component, OnInit, signal } from '@angular/core';
import { CommonModule } from '@angular/common';
import { Router } from '@angular/router';
import { MatTableModule } from '@angular/material/table';
import { MatPaginatorModule, PageEvent } from '@angular/material/paginator';
import { MatButtonModule } from '@angular/material/button';
import { MatButtonToggleModule } from '@angular/material/button-toggle';
import { MatIconModule } from '@angular/material/icon';
import { MatTooltipModule } from '@angular/material/tooltip';
import { MatProgressBarModule } from '@angular/material/progress-bar';
import { MatChipsModule } from '@angular/material/chips';
import { MatDialog } from '@angular/material/dialog';
import { MatMenuModule } from '@angular/material/menu';

import { Patient } from '../../../shared/models/index';
import { DateFormatPipe } from '../../../shared/pipes/date-format.pipe';
import { TranslateService } from '../../../core/i18n/translate.service';
import { TranslatePipe } from '../../../shared/pipes/translate.pipe';
import { PatientsService } from '../patients.service';
import { SearchBarComponent } from '../../../shared/components/search-bar/search-bar.component';
import { OverlayPanelComponent } from '../../../shared/components/overlay-panel/overlay-panel.component';
import {
  ConfirmDialogComponent,
  ConfirmDialogData,
} from '../../../shared/components/confirm-dialog/confirm-dialog.component';
import { PatientFormComponent } from '../patient-form/patient-form.component';

@Component({
  selector: 'app-patient-list',
  standalone: true,
  imports: [
    CommonModule,
    MatTableModule,
    MatPaginatorModule,
    MatButtonModule,
    MatButtonToggleModule,
    MatIconModule,
    MatTooltipModule,
    MatProgressBarModule,
    MatChipsModule,
    MatMenuModule,
    DateFormatPipe,
    TranslatePipe,
    SearchBarComponent,
    OverlayPanelComponent,
    PatientFormComponent,
  ],
  template: `
    <div class="patient-list-container">
      <div class="page-header">
        <div class="header-left">
          <h1 class="page-title">{{ 'patients.title' | t }}</h1>
          <span class="total-badge">{{ patientsService.total() }}</span>
        </div>
        <button mat-fab extended (click)="openCreatePanel()" class="add-btn">
          <mat-icon>person_add</mat-icon>
          {{ 'patients.newPatient' | t }}
        </button>
      </div>

      <div class="toolbar">
        <app-search-bar (search)="onSearch($event)"></app-search-bar>

        <mat-button-toggle-group
          [value]="statusFilter()"
          (change)="onStatusFilterChange($event.value)"
          class="status-toggle">
          <mat-button-toggle value="active">{{ 'patients.filterActive' | t }}</mat-button-toggle>
          <mat-button-toggle value="archived">{{ 'patients.filterArchived' | t }}</mat-button-toggle>
          <mat-button-toggle value="all">{{ 'patients.filterAll' | t }}</mat-button-toggle>
        </mat-button-toggle-group>
      </div>

      @if (patientsService.loading()) {
        <mat-progress-bar mode="indeterminate"></mat-progress-bar>
      }

      <div class="table-wrapper">
        <table mat-table [dataSource]="patientsService.patients()" class="patient-table">
          <ng-container matColumnDef="name">
            <th mat-header-cell *matHeaderCellDef>{{ 'patients.colName' | t }}</th>
            <td mat-cell *matCellDef="let patient">
              <span class="patient-name">{{ patient.last_name }}, {{ patient.first_name }}</span>
            </td>
          </ng-container>

          <ng-container matColumnDef="birth_date">
            <th mat-header-cell *matHeaderCellDef>{{ 'patients.colBirthDate' | t }}</th>
            <td mat-cell *matCellDef="let patient">
              {{ patient.birth_date | dateFormat:'short' }}
            </td>
          </ng-container>

          <ng-container matColumnDef="phone">
            <th mat-header-cell *matHeaderCellDef>{{ 'patients.colPhone' | t }}</th>
            <td mat-cell *matCellDef="let patient">
              {{ patient.phone || ('patients.noData' | t) }}
            </td>
          </ng-container>

          <ng-container matColumnDef="status">
            <th mat-header-cell *matHeaderCellDef>{{ 'patients.colStatus' | t }}</th>
            <td mat-cell *matCellDef="let patient">
              <span class="status-chip" [class.archived]="patient.status === 'archived'">
                {{ patient.status === 'active' ? ts.t('patients.statusActive') : ts.t('patients.statusArchived') }}
              </span>
            </td>
          </ng-container>

          <ng-container matColumnDef="actions">
            <th mat-header-cell *matHeaderCellDef class="actions-header">{{ 'patients.colActions' | t }}</th>
            <td mat-cell *matCellDef="let patient" class="actions-cell">
              <button mat-icon-button
                      [matTooltip]="'patients.edit' | t"
                      (click)="openEditPanel(patient, $event)">
                <mat-icon>edit</mat-icon>
              </button>
              @if (patient.status === 'active') {
                <button mat-icon-button
                        [matTooltip]="'patients.archive' | t"
                        (click)="confirmArchive(patient, $event)">
                  <mat-icon>archive</mat-icon>
                </button>
              } @else {
                <button mat-icon-button
                        [matTooltip]="'patients.restore' | t"
                        (click)="confirmRestore(patient, $event)">
                  <mat-icon>unarchive</mat-icon>
                </button>
              }
            </td>
          </ng-container>

          <tr mat-header-row *matHeaderRowDef="displayedColumns"></tr>
          <tr mat-row
              *matRowDef="let patient; columns: displayedColumns;"
              class="patient-row"
              (click)="onRowClick(patient)">
          </tr>
        </table>

        @if (!patientsService.loading() && patientsService.patients().length === 0) {
          <div class="empty-state">
            <mat-icon class="empty-icon">people_outline</mat-icon>
            <p class="empty-text">{{ 'patients.noResults' | t }}</p>
            <p class="empty-sub">{{ 'patients.adjustFilters' | t }}</p>
          </div>
        }
      </div>

      <mat-paginator
        [length]="patientsService.total()"
        [pageSize]="patientsService.pageSize()"
        [pageIndex]="patientsService.currentPage()"
        [pageSizeOptions]="[25, 50, 100]"
        (page)="onPageChange($event)"
        showFirstLastButtons>
      </mat-paginator>
    </div>

    <app-overlay-panel [open]="panelOpen()" [width]="520" (closed)="onPanelClosed()">
      <span panelTitle>{{ editingPatient() ? ('patients.editPatient' | t) : ('patients.newPatient' | t) }}</span>
      <app-patient-form
        [patient]="editingPatient()"
        (saved)="onPatientSaved($event)">
      </app-patient-form>
    </app-overlay-panel>
  `,
  styles: [`
    .patient-list-container { padding: 24px; display: flex; flex-direction: column; gap: 16px; }
    .page-header { display: flex; align-items: center; justify-content: space-between; }
    .header-left { display: flex; align-items: center; gap: 12px; }
    .page-title { font-size: 28px; font-weight: 500; margin: 0; color: var(--mat-sys-on-surface, #1c1b1f); }
    .total-badge { background: var(--mat-sys-secondary-container, rgba(0, 120, 212, 0.1)); color: var(--mat-sys-on-secondary-container, #0078d4); font-size: 13px; font-weight: 600; padding: 2px 10px; border-radius: 12px; }
    .toolbar { display: flex; align-items: center; gap: 16px; flex-wrap: wrap; }
    .status-toggle { flex-shrink: 0; }
    .table-wrapper { border: 1px solid var(--mat-sys-outline-variant, rgba(0,0,0,0.12)); border-radius: 8px; overflow: hidden; }
    .patient-table { width: 100%; }
    .patient-row { cursor: pointer; }
    .patient-row:hover { background-color: var(--mat-sys-surface-variant, rgba(0,0,0,0.04)); }
    .patient-name { font-weight: 500; }
    .status-chip { font-size: 12px; font-weight: 500; padding: 3px 10px; border-radius: 12px; background: var(--mat-sys-primary-container, rgba(0, 120, 212, 0.1)); color: var(--mat-sys-on-primary-container, #0078d4); }
    .status-chip.archived { background: var(--mat-sys-error-container, rgba(186, 26, 26, 0.1)); color: var(--mat-sys-on-error-container, #ba1a1a); }
    .actions-header, .actions-cell { text-align: right; white-space: nowrap; }
    .empty-state { display: flex; flex-direction: column; align-items: center; padding: 64px 24px; color: var(--mat-sys-on-surface-variant, #666); }
    .empty-icon { font-size: 48px; width: 48px; height: 48px; margin-bottom: 12px; opacity: 0.5; }
    .empty-text { font-size: 16px; font-weight: 500; margin: 0 0 4px; }
    .empty-sub { font-size: 13px; margin: 0; opacity: 0.7; }
    .add-btn { flex-shrink: 0; }
  `],
})
export class PatientListComponent implements OnInit {
  readonly displayedColumns = ['name', 'birth_date', 'phone', 'status', 'actions'];

  readonly statusFilter = signal<string>('active');
  readonly searchTerm = signal('');
  readonly panelOpen = signal(false);
  readonly editingPatient = signal<Patient | null>(null);

  constructor(
    public patientsService: PatientsService,
    public ts: TranslateService,
    private router: Router,
    private dialog: MatDialog,
  ) {}

  ngOnInit(): void {
    this.fetchPatients();
  }

  private fetchPatients(): void {
    const status = this.statusFilter() === 'all' ? undefined : this.statusFilter();
    this.patientsService.loadPatients({
      search: this.searchTerm() || undefined,
      status,
      page: this.patientsService.currentPage() + 1,
      limit: this.patientsService.pageSize(),
    });
  }

  onSearch(term: string): void {
    this.searchTerm.set(term);
    this.patientsService.currentPage.set(0);
    this.fetchPatients();
  }

  onStatusFilterChange(value: string): void {
    this.statusFilter.set(value);
    this.patientsService.currentPage.set(0);
    this.fetchPatients();
  }

  onPageChange(event: PageEvent): void {
    this.patientsService.currentPage.set(event.pageIndex);
    this.patientsService.pageSize.set(event.pageSize);
    this.fetchPatients();
  }

  onRowClick(patient: Patient): void {
    this.router.navigate(['/patients', patient.id]);
  }

  openCreatePanel(): void {
    this.editingPatient.set(null);
    this.panelOpen.set(true);
  }

  openEditPanel(patient: Patient, event: MouseEvent): void {
    event.stopPropagation();
    this.editingPatient.set(patient);
    this.panelOpen.set(true);
  }

  onPanelClosed(): void {
    this.panelOpen.set(false);
    this.editingPatient.set(null);
  }

  onPatientSaved(_patient: Patient): void {
    this.panelOpen.set(false);
    this.editingPatient.set(null);
  }

  confirmArchive(patient: Patient, event: MouseEvent): void {
    event.stopPropagation();
    const name = `${patient.last_name}, ${patient.first_name}`;
    const ref = this.dialog.open(ConfirmDialogComponent, {
      data: {
        title: this.ts.t('dialog.archiveTitle'),
        message: this.ts.t('dialog.archiveMessage', { name }),
        confirmText: this.ts.t('dialog.archiveConfirm'),
      } as ConfirmDialogData,
    });
    ref.afterClosed().subscribe((confirmed) => {
      if (confirmed) {
        this.patientsService.archivePatient(patient.id);
      }
    });
  }

  confirmRestore(patient: Patient, event: MouseEvent): void {
    event.stopPropagation();
    const name = `${patient.last_name}, ${patient.first_name}`;
    const ref = this.dialog.open(ConfirmDialogComponent, {
      data: {
        title: this.ts.t('dialog.restoreTitle'),
        message: this.ts.t('dialog.restoreMessage', { name }),
        confirmText: this.ts.t('dialog.restoreConfirm'),
      } as ConfirmDialogData,
    });
    ref.afterClosed().subscribe((confirmed) => {
      if (confirmed) {
        this.patientsService.restorePatient(patient.id);
      }
    });
  }
}
