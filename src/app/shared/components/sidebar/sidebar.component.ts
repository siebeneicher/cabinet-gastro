import { Component } from '@angular/core';
import { CommonModule } from '@angular/common';
import { RouterModule } from '@angular/router';
import { MatListModule } from '@angular/material/list';
import { MatIconModule } from '@angular/material/icon';
import { MatButtonModule } from '@angular/material/button';
import { TranslateService } from '../../../core/i18n/translate.service';
import { TranslatePipe } from '../../pipes/translate.pipe';

export interface NavItem {
  icon: string;
  labelKey: string;
  route: string;
}

@Component({
  selector: 'app-sidebar',
  standalone: true,
  imports: [
    CommonModule,
    RouterModule,
    MatListModule,
    MatIconModule,
    MatButtonModule,
    TranslatePipe,
  ],
  template: `
    <div class="sidebar-container">
      <div class="sidebar-header">
        <mat-icon class="logo-icon">local_hospital</mat-icon>
        <span class="logo-text">{{ 'app.name' | t }}</span>
      </div>

      <mat-nav-list>
        @for (item of navItems; track item.route) {
          <a mat-list-item
             [routerLink]="item.route"
             routerLinkActive="active-link"
             [routerLinkActiveOptions]="{ exact: item.route === '/dashboard' }">
            <mat-icon matListItemIcon>{{ item.icon }}</mat-icon>
            <span matListItemTitle>{{ item.labelKey | t }}</span>
          </a>
        }
      </mat-nav-list>

      <div class="sidebar-footer">
        <button mat-button class="lang-toggle" (click)="ts.toggle()">
          <mat-icon class="lang-icon">translate</mat-icon>
          <span class="lang-label">{{ ts.langLabel() }}</span>
        </button>
        <span class="version-text">v1.0.0</span>
      </div>
    </div>
  `,
  styles: [`
    :host {
      display: flex;
      flex-direction: column;
      height: 100%;
    }

    .sidebar-container {
      display: flex;
      flex-direction: column;
      height: 100%;
      width: 260px;
      overflow-x: hidden;
    }

    .sidebar-header {
      display: flex;
      align-items: center;
      gap: 12px;
      padding: 16px;
      min-height: 64px;
    }

    .logo-icon {
      font-size: 28px;
      width: 28px;
      height: 28px;
      color: var(--mat-sys-primary, #0078d4);
      flex-shrink: 0;
    }

    .logo-text {
      font-size: 16px;
      font-weight: 600;
      white-space: nowrap;
      overflow: hidden;
      color: var(--mat-sys-on-surface, #1c1b1f);
    }

    mat-nav-list {
      flex: 1;
      overflow-y: auto;
      overflow-x: hidden;
      padding-top: 0;
    }

    .active-link {
      background-color: var(--mat-sys-secondary-container, rgba(0, 120, 212, 0.12)) !important;
      color: var(--mat-sys-on-secondary-container, #0078d4) !important;
    }

    .active-link mat-icon {
      color: var(--mat-sys-on-secondary-container, #0078d4) !important;
    }

    .sidebar-footer {
      display: flex;
      flex-direction: column;
      align-items: center;
      padding: 8px 12px 12px;
      border-top: 1px solid var(--mat-sys-outline-variant, rgba(0,0,0,0.12));
      gap: 4px;
    }

    .lang-toggle {
      min-width: 0;
      padding: 4px 12px;
      font-size: 13px;
      display: flex;
      align-items: center;
      gap: 6px;
    }

    .lang-icon { font-size: 18px; width: 18px; height: 18px; }
    .lang-label { font-weight: 600; }

    .version-text {
      font-size: 12px;
      color: var(--mat-sys-on-surface-variant, #666);
    }
  `],
})
export class SidebarComponent {
  constructor(public ts: TranslateService) {}

  readonly navItems: NavItem[] = [
    { icon: 'dashboard',        labelKey: 'nav.dashboard',      route: '/dashboard' },
    { icon: 'people',           labelKey: 'nav.patients',       route: '/patients' },
    { icon: 'event_note',       labelKey: 'nav.consultations',  route: '/consultations' },
    { icon: 'medical_services', labelKey: 'nav.procedures',     route: '/procedures' },
    { icon: 'biotech',          labelKey: 'nav.labResults',     route: '/lab-results' },
    { icon: 'folder',           labelKey: 'nav.documents',      route: '/documents' },
    { icon: 'assessment',       labelKey: 'nav.reportsExport',  route: '/export' },
    { icon: 'backup',           labelKey: 'nav.backups',        route: '/backup' },
    { icon: 'settings',         labelKey: 'nav.settings',       route: '/settings' },
  ];
}
