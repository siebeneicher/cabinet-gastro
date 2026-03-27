import { Component, Input, Output, EventEmitter, HostListener } from '@angular/core';
import { CommonModule } from '@angular/common';
import { MatIconModule } from '@angular/material/icon';
import { MatButtonModule } from '@angular/material/button';
import { animate, state, style, transition, trigger } from '@angular/animations';

@Component({
  selector: 'app-overlay-panel',
  standalone: true,
  imports: [
    CommonModule,
    MatIconModule,
    MatButtonModule,
  ],
  animations: [
    trigger('slidePanel', [
      state('void', style({ transform: 'translateX(100%)' })),
      state('visible', style({ transform: 'translateX(0)' })),
      transition('void => visible', [
        animate('250ms ease-out'),
      ]),
      transition('visible => void', [
        animate('200ms ease-in'),
      ]),
    ]),
    trigger('fadeBackdrop', [
      state('void', style({ opacity: 0 })),
      state('visible', style({ opacity: 1 })),
      transition('void => visible', [
        animate('200ms ease-out'),
      ]),
      transition('visible => void', [
        animate('150ms ease-in'),
      ]),
    ]),
  ],
  template: `
    @if (open) {
      <div class="overlay-backdrop"
           [@fadeBackdrop]="'visible'"
           (click)="onBackdropClick()">
      </div>
      <div class="overlay-panel"
           [@slidePanel]="'visible'"
           [style.width.px]="width"
           role="dialog"
           aria-modal="true">
        <div class="panel-header">
          <h3 class="panel-title">
            <ng-content select="[panelTitle]"></ng-content>
          </h3>
          <button mat-icon-button (click)="close()" aria-label="Close panel">
            <mat-icon>close</mat-icon>
          </button>
        </div>
        <div class="panel-body">
          <ng-content></ng-content>
        </div>
      </div>
    }
  `,
  styles: [`
    .overlay-backdrop {
      position: fixed;
      inset: 0;
      background: rgba(0, 0, 0, 0.32);
      z-index: 200;
    }

    .overlay-panel {
      position: fixed;
      top: 0;
      right: 0;
      bottom: 0;
      z-index: 201;
      background: var(--mat-sys-surface, #fff);
      box-shadow: -4px 0 24px rgba(0, 0, 0, 0.15);
      display: flex;
      flex-direction: column;
      max-width: 100vw;
    }

    .panel-header {
      display: flex;
      align-items: center;
      justify-content: space-between;
      padding: 12px 16px;
      border-bottom: 1px solid var(--mat-sys-outline-variant, rgba(0,0,0,0.12));
      min-height: 56px;
    }

    .panel-title {
      margin: 0;
      font-size: 18px;
      font-weight: 500;
    }

    .panel-body {
      flex: 1;
      overflow-y: auto;
      padding: 16px;
    }
  `],
})
export class OverlayPanelComponent {
  @Input() open = false;
  @Input() width = 480;
  @Output() closed = new EventEmitter<void>();

  @HostListener('document:keydown.escape')
  onEscapeKey(): void {
    if (this.open) {
      this.close();
    }
  }

  onBackdropClick(): void {
    this.close();
  }

  close(): void {
    this.open = false;
    this.closed.emit();
  }
}
