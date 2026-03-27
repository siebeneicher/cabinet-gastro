import { Component, OnInit } from '@angular/core';
import { CommonModule } from '@angular/common';
import { RouterModule } from '@angular/router';
import { MatCardModule } from '@angular/material/card';
import { MatIconModule } from '@angular/material/icon';
import { MatListModule } from '@angular/material/list';
import { MatButtonModule } from '@angular/material/button';
import { MatDividerModule } from '@angular/material/divider';

import { IpcService } from '../../core/services/ipc.service';
import { TranslateService } from '../../core/i18n/translate.service';
import { TranslatePipe } from '../../shared/pipes/translate.pipe';
import { SearchBarComponent } from '../../shared/components/search-bar/search-bar.component';
import { Patient, PaginatedResult } from '../../shared/models/index';

interface StatCard {
  icon: string;
  labelKey: string;
  value: string;
  color: string;
}

@Component({
  selector: 'app-dashboard',
  standalone: true,
  imports: [
    CommonModule,
    RouterModule,
    MatCardModule,
    MatIconModule,
    MatListModule,
    MatButtonModule,
    MatDividerModule,
    SearchBarComponent,
    TranslatePipe,
  ],
  template: `
    <div class="dashboard-container">
      <h1 class="dashboard-title">{{ 'dashboard.title' | t }}</h1>
      <p class="dashboard-subtitle">{{ 'dashboard.welcome' | t }}</p>

      <div class="stats-grid">
        @for (stat of stats; track stat.labelKey) {
          <mat-card class="stat-card" appearance="outlined">
            <mat-card-content>
              <mat-icon class="stat-icon" [style.color]="stat.color">{{ stat.icon }}</mat-icon>
              <div class="stat-value">{{ stat.value }}</div>
              <div class="stat-label">{{ stat.labelKey | t }}</div>
            </mat-card-content>
          </mat-card>
        }
      </div>

      <section class="dashboard-section">
        <h2 class="section-title">
          <mat-icon class="section-icon">search</mat-icon>
          {{ 'dashboard.quickSearch' | t }}
        </h2>
        <app-search-bar (search)="onSearch($event)"></app-search-bar>

        @if (searchPerformed) {
          <div class="search-results">
            @if (searchResults.length > 0) {
              <mat-list>
                @for (patient of searchResults; track patient.id) {
                  <mat-list-item>
                    <mat-icon matListItemIcon>person</mat-icon>
                    <div matListItemTitle>
                      {{ patient.last_name }} {{ patient.first_name }}
                    </div>
                    <div matListItemLine>
                      @if (patient.phone) {
                        <span class="patient-phone">{{ patient.phone }}</span>
                      } @else {
                        <span class="patient-phone text-muted">{{ 'dashboard.noPhone' | t }}</span>
                      }
                      <span class="patient-status" [class.archived]="patient.status === 'archived'">
                        {{ patient.status === 'active' ? ts.t('patients.statusActive') : ts.t('patients.statusArchived') }}
                      </span>
                    </div>
                    <div matListItemMeta>
                      <a mat-button color="primary" [routerLink]="['/patients', patient.id]">
                        <mat-icon>visibility</mat-icon>
                        {{ 'dashboard.view' | t }}
                      </a>
                    </div>
                  </mat-list-item>
                  <mat-divider></mat-divider>
                }
              </mat-list>
              <p class="results-count">
                {{ ts.t('dashboard.patientsFound', { count: searchTotal }) }}
              </p>
            } @else {
              <div class="empty-state">
                <mat-icon>person_off</mat-icon>
                <p>{{ ts.t('dashboard.noResults', { term: lastSearchTerm }) }}</p>
              </div>
            }
          </div>
        }
      </section>

      <section class="dashboard-section">
        <h2 class="section-title">
          <mat-icon class="section-icon">history</mat-icon>
          {{ 'dashboard.recentPatients' | t }}
        </h2>
        @if (recentPatients.length > 0) {
          <mat-card appearance="outlined">
            <mat-list>
              @for (patient of recentPatients; track patient.id; let last = $last) {
                <a mat-list-item [routerLink]="['/patients', patient.id]" class="recent-patient-item">
                  <mat-icon matListItemIcon>person</mat-icon>
                  <div matListItemTitle>
                    {{ patient.last_name }} {{ patient.first_name }}
                  </div>
                  <div matListItemLine>
                    @if (patient.phone) {
                      <span class="patient-phone">{{ patient.phone }}</span>
                    }
                  </div>
                  <div matListItemMeta>
                    <mat-icon class="chevron-icon">chevron_right</mat-icon>
                  </div>
                </a>
                @if (!last) {
                  <mat-divider></mat-divider>
                }
              }
            </mat-list>
          </mat-card>
        } @else {
          <div class="empty-state">
            <mat-icon>inbox</mat-icon>
            <p>{{ 'dashboard.noPatientsYet' | t }}</p>
          </div>
        }
      </section>
    </div>
  `,
  styles: [`
    .dashboard-container { padding: 24px; max-inline-size: 1200px; margin: 0 auto; }
    .dashboard-title { font-size: 28px; font-weight: 500; margin: 0 0 4px; color: var(--mat-sys-on-surface, #1c1b1f); }
    .dashboard-subtitle { font-size: 14px; color: var(--mat-sys-on-surface-variant, #49454f); margin: 0 0 32px; }

    .stats-grid { display: grid; grid-template-columns: repeat(4, 1fr); gap: 16px; margin-block-end: 40px; }
    @media (max-inline-size: 960px) { .stats-grid { grid-template-columns: repeat(2, 1fr); } }
    @media (max-inline-size: 480px) { .stats-grid { grid-template-columns: 1fr; } }
    .stat-card { text-align: center; }
    .stat-card mat-card-content { padding: 24px 16px; display: flex; flex-direction: column; align-items: center; gap: 8px; }
    .stat-icon { font-size: 36px; inline-size: 36px; block-size: 36px; }
    .stat-value { font-size: 32px; font-weight: 600; line-height: 1; color: var(--mat-sys-on-surface, #1c1b1f); }
    .stat-label { font-size: 13px; color: var(--mat-sys-on-surface-variant, #49454f); }

    .dashboard-section { margin-block-end: 36px; }
    .section-title { font-size: 18px; font-weight: 500; color: var(--mat-sys-on-surface, #1c1b1f); margin: 0 0 16px; display: flex; align-items: center; gap: 8px; }
    .section-icon { font-size: 22px; inline-size: 22px; block-size: 22px; color: var(--mat-sys-primary, #6750a4); }

    .search-results { margin-block-start: 16px; }
    .results-count { font-size: 13px; color: var(--mat-sys-on-surface-variant, #49454f); margin: 8px 0 0; padding-inline-start: 16px; }

    .patient-phone { font-size: 13px; color: var(--mat-sys-on-surface-variant, #49454f); margin-inline-end: 12px; }
    .patient-phone.text-muted { font-style: italic; opacity: 0.6; }
    .patient-status { font-size: 11px; font-weight: 500; text-transform: uppercase; letter-spacing: 0.5px; padding: 2px 8px; border-radius: 12px; background: var(--mat-sys-primary-container, #eaddff); color: var(--mat-sys-on-primary-container, #21005d); }
    .patient-status.archived { background: var(--mat-sys-surface-variant, #e7e0ec); color: var(--mat-sys-on-surface-variant, #49454f); }

    .recent-patient-item { cursor: pointer; }
    .recent-patient-item:hover { background: var(--mat-sys-surface-variant, rgba(0, 0, 0, 0.04)); }
    .chevron-icon { color: var(--mat-sys-on-surface-variant, #49454f); }

    .empty-state { display: flex; flex-direction: column; align-items: center; padding: 32px 16px; color: var(--mat-sys-on-surface-variant, #49454f); }
    .empty-state mat-icon { font-size: 48px; inline-size: 48px; block-size: 48px; opacity: 0.5; margin-block-end: 8px; }
    .empty-state p { margin: 0; font-size: 14px; }
  `],
})
export class DashboardComponent implements OnInit {

  stats: StatCard[] = [
    { icon: 'people',           labelKey: 'dashboard.activePatients',      value: '0', color: '#0078d4' },
    { icon: 'archive',          labelKey: 'dashboard.archivedPatients',    value: '0', color: '#607d8b' },
    { icon: 'event_note',       labelKey: 'dashboard.consultationsMonth',  value: '\u2014', color: '#2e7d32' },
    { icon: 'medical_services', labelKey: 'dashboard.proceduresMonth',     value: '\u2014', color: '#ed6c02' },
  ];

  recentPatients: Patient[] = [];
  searchResults: Patient[] = [];
  searchTotal = 0;
  searchPerformed = false;
  lastSearchTerm = '';

  constructor(
    private readonly ipc: IpcService,
    public readonly ts: TranslateService,
  ) {}

  ngOnInit(): void {
    this.loadStats();
    this.loadRecentPatients();
  }

  private async loadStats(): Promise<void> {
    try {
      const result = await this.ipc.invoke<{ totalActive: number; totalArchived: number }>('patient:stats');
      this.stats = this.stats.map((card) => {
        if (card.labelKey === 'dashboard.activePatients') {
          return { ...card, value: String(result.totalActive) };
        }
        if (card.labelKey === 'dashboard.archivedPatients') {
          return { ...card, value: String(result.totalArchived) };
        }
        return card;
      });
    } catch { /* browser dev mode */ }
  }

  private async loadRecentPatients(): Promise<void> {
    try {
      const result = await this.ipc.invoke<PaginatedResult<Patient>>('patient:list', { limit: 5 });
      this.recentPatients = result.data;
    } catch { /* browser dev mode */ }
  }

  async onSearch(term: string): Promise<void> {
    this.lastSearchTerm = term;
    if (!term.trim()) {
      this.searchPerformed = false;
      this.searchResults = [];
      this.searchTotal = 0;
      return;
    }
    this.searchPerformed = true;
    try {
      const result = await this.ipc.invoke<PaginatedResult<Patient>>('patient:list', { search: term, limit: 10 });
      this.searchResults = result.data;
      this.searchTotal = result.total;
    } catch {
      this.searchResults = [];
      this.searchTotal = 0;
    }
  }
}
