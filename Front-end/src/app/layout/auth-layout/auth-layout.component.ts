import { ChangeDetectionStrategy, Component } from '@angular/core';
import { RouterLink, RouterOutlet } from '@angular/router';

import { AppIconComponent } from '../../shared/components/app-icon/app-icon.component';
import { ThemeToggleComponent } from '../../shared/components/theme-toggle/theme-toggle.component';

/** Centered card layout used by the login and register pages. */
@Component({
  selector: 'app-auth-layout',
  standalone: true,
  imports: [RouterOutlet, RouterLink, AppIconComponent, ThemeToggleComponent],
  changeDetection: ChangeDetectionStrategy.OnPush,
  template: `
    <div class="auth-shell">
      <div class="auth-shell__toolbar"><app-theme-toggle /></div>

      <main class="auth-shell__main">
        <a class="auth-brand" routerLink="/">
          <span class="auth-brand__logo"><app-icon name="tasks" /></span>
          <span>مدير المهام</span>
        </a>

        <section class="card auth-card">
          <router-outlet />
        </section>
      </main>
    </div>
  `,
  styles: `
    .auth-shell {
      position: relative;
      display: flex;
      align-items: center;
      justify-content: center;
      min-height: 100vh;
      padding: 1.5rem 1rem;
      background: var(--color-surface-alt);
    }

    .auth-shell__toolbar {
      position: absolute;
      inset-block-start: 1rem;
      inset-inline-end: 1rem;
    }

    .auth-shell__main {
      width: 100%;
      max-width: 420px;
    }

    .auth-brand {
      display: flex;
      align-items: center;
      justify-content: center;
      gap: 0.6rem;
      margin-bottom: 1.25rem;
      font-size: 1.35rem;
      font-weight: 700;
      color: var(--color-text);
    }

    .auth-brand__logo {
      display: inline-flex;
      align-items: center;
      justify-content: center;
      width: 40px;
      height: 40px;
      color: var(--color-on-primary);
      background: var(--color-primary);
      border-radius: var(--radius-sm);
    }

    .auth-card {
      padding: 1.75rem;
      box-shadow: var(--shadow-md);
    }
  `,
})
export class AuthLayoutComponent {}
