import { Component, Input } from '@angular/core';
import { CommonModule } from '@angular/common';
import { MatCardModule } from '@angular/material/card';
import { MatIconModule } from '@angular/material/icon';
import { TranslateService } from '../../../core/i18n/translate.service';
import { TranslatePipe } from '../../pipes/translate.pipe';

@Component({
  selector: 'app-stub-page',
  standalone: true,
  imports: [
    CommonModule,
    MatCardModule,
    MatIconModule,
    TranslatePipe,
  ],
  template: `
    <div class="stub-container">
      <mat-card class="stub-card">
        <mat-card-content>
          <mat-icon class="stub-icon">construction</mat-icon>
          <h2 class="stub-title">{{ featureNameKey ? (featureNameKey | t) : featureName }}</h2>
          <p class="stub-description">{{ descriptionKey ? (descriptionKey | t) : description }}</p>
          <p class="stub-coming-soon">{{ 'stub.comingSoon' | t }}</p>
        </mat-card-content>
      </mat-card>
    </div>
  `,
  styles: [`
    .stub-container {
      display: flex;
      justify-content: center;
      align-items: center;
      min-height: calc(100vh - 128px);
      padding: 24px;
    }

    .stub-card {
      max-width: 480px;
      width: 100%;
      text-align: center;
      padding: 48px 32px;
    }

    .stub-icon {
      font-size: 64px;
      width: 64px;
      height: 64px;
      color: var(--mat-sys-primary, #0078d4);
      margin-bottom: 16px;
    }

    .stub-title {
      font-size: 24px;
      font-weight: 500;
      margin: 0 0 12px;
      color: var(--mat-sys-on-surface, #1c1b1f);
    }

    .stub-description {
      font-size: 14px;
      color: var(--mat-sys-on-surface-variant, #666);
      margin: 0 0 24px;
      line-height: 1.5;
    }

    .stub-coming-soon {
      font-size: 13px;
      font-weight: 500;
      color: var(--mat-sys-tertiary, #5b6abf);
      background: var(--mat-sys-tertiary-container, rgba(91, 106, 191, 0.08));
      display: inline-block;
      padding: 6px 16px;
      border-radius: 16px;
      margin: 0;
    }
  `],
})
export class StubPageComponent {
  @Input() featureName = 'Feature';
  @Input() description = '';
  /** Translation key for the feature name. Takes precedence over featureName. */
  @Input() featureNameKey = '';
  /** Translation key for the description. Takes precedence over description. */
  @Input() descriptionKey = '';
}
