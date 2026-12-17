import { ChangeDetectionStrategy, Component, inject, signal } from '@angular/core';
import { FormBuilder, ReactiveFormsModule, Validators } from '@angular/forms';
import { ActivatedRoute, Router, RouterLink } from '@angular/router';

import { AuthService } from '../../../core/services/auth.service';
import { parseApiError } from '../../../shared/utils/api-error.util';

type LoginField = 'email' | 'password';

@Component({
  selector: 'app-login',
  standalone: true,
  imports: [ReactiveFormsModule, RouterLink],
  changeDetection: ChangeDetectionStrategy.OnPush,
  template: `
    <h1 class="auth-title">تسجيل الدخول</h1>
    <p class="auth-subtitle">أهلاً بعودتك، سجّل دخولك لإدارة مهامك.</p>

    @if (justRegistered) {
      <div class="alert alert--success" role="status">تم إنشاء الحساب بنجاح، يمكنك تسجيل الدخول الآن.</div>
    }
    @if (errorMessage(); as message) {
      <div class="alert alert--error" role="alert">{{ message }}</div>
    }

    <form [formGroup]="form" (ngSubmit)="submit()" novalidate>
      <div class="form-field">
        <label for="login-email">البريد الإلكتروني</label>
        <input
          id="login-email"
          type="email"
          class="form-control"
          formControlName="email"
          autocomplete="email"
          dir="ltr"
        />
        @if (fieldError('email'); as error) {
          <small class="form-error">{{ error }}</small>
        }
      </div>

      <div class="form-field">
        <label for="login-password">كلمة المرور</label>
        <input
          id="login-password"
          type="password"
          class="form-control"
          formControlName="password"
          autocomplete="current-password"
          dir="ltr"
        />
        @if (fieldError('password'); as error) {
          <small class="form-error">{{ error }}</small>
        }
      </div>

      <button type="submit" class="btn btn--primary btn--block" [disabled]="submitting()">
        {{ submitting() ? 'جارٍ تسجيل الدخول...' : 'تسجيل الدخول' }}
      </button>
    </form>

    <p class="auth-switch">ليس لديك حساب؟ <a routerLink="/register">إنشاء حساب جديد</a></p>
  `,
})
export class LoginComponent {
  private readonly formBuilder = inject(FormBuilder);
  private readonly auth = inject(AuthService);
  private readonly router = inject(Router);
  private readonly route = inject(ActivatedRoute);

  protected readonly justRegistered = this.route.snapshot.queryParamMap.get('registered') === '1';

  protected readonly submitting = signal(false);
  protected readonly errorMessage = signal<string | null>(null);
  private readonly serverFieldErrors = signal<Record<string, string>>({});

  protected readonly form = this.formBuilder.nonNullable.group({
    email: ['', [Validators.required, Validators.email]],
    password: ['', [Validators.required]],
  });

  protected submit(): void {
    this.form.markAllAsTouched();
    if (this.form.invalid || this.submitting()) {
      return;
    }

    this.submitting.set(true);
    this.errorMessage.set(null);
    this.serverFieldErrors.set({});

    this.auth.login(this.form.getRawValue()).subscribe({
      next: () => void this.router.navigateByUrl(this.resolveReturnUrl()),
      error: (error: unknown) => {
        const parsed = parseApiError(error, {
          unauthorizedMessage: 'البريد الإلكتروني أو كلمة المرور غير صحيحة.',
        });
        this.errorMessage.set(parsed.message);
        this.serverFieldErrors.set(parsed.fields);
        this.submitting.set(false);
      },
    });
  }

  protected fieldError(field: LoginField): string | null {
    const serverError = this.serverFieldErrors()[field];
    if (serverError) {
      return serverError;
    }

    const control = this.form.controls[field];
    if (!control.touched || !control.errors) {
      return null;
    }
    if (control.errors['required']) {
      return 'هذا الحقل مطلوب.';
    }
    if (control.errors['email']) {
      return 'صيغة البريد الإلكتروني غير صحيحة.';
    }
    return null;
  }

  /** Only allow in-app paths as a return URL (prevents open redirects). */
  private resolveReturnUrl(): string {
    const returnUrl = this.route.snapshot.queryParamMap.get('returnUrl');
    return returnUrl && returnUrl.startsWith('/') && !returnUrl.startsWith('//') ? returnUrl : '/';
  }
}
