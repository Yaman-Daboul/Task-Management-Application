import { ChangeDetectionStrategy, Component, inject } from '@angular/core';

import { ThemeService } from '../../../core/services/theme.service';
import { AppIconComponent } from '../app-icon/app-icon.component';

@Component({
  selector: 'app-theme-toggle',
  standalone: true,
  imports: [AppIconComponent],
  changeDetection: ChangeDetectionStrategy.OnPush,
  template: `
    <button
      type="button"
      class="theme-toggle"
      (click)="theme.toggle()"
      [attr.aria-label]="theme.isDark() ? 'التبديل إلى الوضع النهاري' : 'التبديل إلى الوضع الليلي'"
      [attr.title]="theme.isDark() ? 'الوضع النهاري' : 'الوضع الليلي'"
    >
      <app-icon [name]="theme.isDark() ? 'sun' : 'moon'" />
    </button>
  `,
  styles: `
    .theme-toggle {
      display: inline-flex;
      align-items: center;
      justify-content: center;
      width: 40px;
      height: 40px;
      color: var(--color-primary);
      background: var(--color-primary-soft);
      border: 1px solid var(--color-border);
      border-radius: 50%;
      cursor: pointer;
      transition:
        background-color var(--transition),
        border-color var(--transition);
    }

    .theme-toggle:hover {
      border-color: var(--color-primary);
    }
  `,
})
export class ThemeToggleComponent {
  protected readonly theme = inject(ThemeService);
}
