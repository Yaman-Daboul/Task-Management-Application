import { ChangeDetectionStrategy, Component, inject, signal } from '@angular/core';
import {
  AbstractControl,
  FormBuilder,
  ReactiveFormsModule,
  ValidationErrors,
  Validators,
} from '@angular/forms';
import { Router, RouterLink } from '@angular/router';

import { AuthService } from '../../../core/services/auth.service';
import { parseApiError } from '../../../shared/utils/api-error.util';

type RegisterField = 'name' | 'email' | 'password' | 'password_confirmation';

function passwordsMatchValidator(group: AbstractControl): ValidationErrors | null {
  const password = group.get('password')?.value;
  const confirmation = group.get('password_confirmation')?.value;
  return password === confirmation ? null : { passwordMismatch: true };
}

@Component({
  selector: 'app-register',
  standalone: true,
  imports: [ReactiveFormsModule, RouterLink],
  changeDetection: ChangeDetectionStrategy.OnPush,
  template: `
    <h1 class="auth-title">إنشاء حساب جديد</h1>
    <p class="auth-subtitle">أنشئ حسابك وابدأ بتنظيم مهامك.</p>

    @if (errorMessage(); as message) {
      <div class="alert alert--error" role="alert">{{ message }}</div>
    }

    <form [formGroup]="form" (ngSubmit)="submit()" novalidate>
      <div class="form-field">
        <label for="register-name">الاسم</label>
        <input id="register-name" type="text" class="form-control" formControlName="name" autocomplete="name" />
        @if (fieldError('name'); as error) {
          <small class="form-error">{{ error }}</small>
        }
      </div>

      <div class="form-field">
        <label for="register-email">البريد الإلكتروني</label>
        <input
          id="register-email"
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
        <label for="register-password">كلمة المرور</label>
        <input
          id="register-password"
          type="password"
          class="form-control"
          formControlName="password"
          autocomplete="new-password"
          dir="ltr"
        />
        @if (fieldError('password'); as error) {
          <small class="form-error">{{ error }}</small>
        }
      </div>

      <div class="form-field">
        <label for="register-password-confirmation">تأكيد كلمة المرور</label>
        <input
          id="register-password-confirmation"
          type="password"
          class="form-control"
          formControlName="password_confirmation"
          autocomplete="new-password"
          dir="ltr"
        />
        @if (fieldError('password_confirmation'); as error) {
          <small class="form-error">{{ error }}</small>
        }
      </div>

      <button type="submit" class="btn btn--primary btn--block" [disabled]="submitting()">
        {{ submitting() ? 'جارٍ إنشاء الحساب...' : 'إنشاء الحساب' }}
      </button>
    </form>

    <p class="auth-switch">لديك حساب بالفعل؟ <a routerLink="/login">تسجيل الدخول</a></p>
  `,
})
export class RegisterComponent {
  private readonly formBuilder = inject(FormBuilder);
  private readonly auth = inject(AuthService);
  private readonly router = inject(Router);

  protected readonly submitting = signal(false);
  protected readonly errorMessage = signal<string | null>(null);
  private readonly serverFieldErrors = signal<Record<string, string>>({});

  protected readonly form = this.formBuilder.nonNullable.group(
    {
      name: ['', [Validators.required, Validators.maxLength(255)]],
      email: ['', [Validators.required, Validators.email]],
      password: ['', [Validators.required, Validators.minLength(8)]],
      password_confirmation: ['', [Validators.required]],
    },
    { validators: passwordsMatchValidator },
  );

  protected submit(): void {
    this.form.markAllAsTouched();
    if (this.form.invalid || this.submitting()) {
      return;
    }

    this.submitting.set(true);
    this.errorMessage.set(null);
    this.serverFieldErrors.set({});

    this.auth.register(this.form.getRawValue()).subscribe({
      next: () => void this.router.navigate(['/login'], { queryParams: { registered: '1' } }),
      error: (error: unknown) => {
        const parsed = parseApiError(error, {
          serverErrorMessage:
            'تعذّر إنشاء الحساب بسبب خطأ في الخادم. قد يكون السبب إعدادات البريد (SMTP) في الباك إند.',
        });
        this.errorMessage.set(parsed.message);
        this.serverFieldErrors.set(parsed.fields);
        this.submitting.set(false);
      },
    });
  }

  protected fieldError(field: RegisterField): string | null {
    const serverError = this.serverFieldErrors()[field];
    if (serverError) {
      return serverError;
    }

    const control = this.form.controls[field];
    if (!control.touched) {
      return null;
    }
    if (control.errors?.['required']) {
      return 'هذا الحقل مطلوب.';
    }
    if (control.errors?.['email']) {
      return 'صيغة البريد الإلكتروني غير صحيحة.';
    }
    if (control.errors?.['minlength']) {
      return 'كلمة المرور يجب ألا تقل عن 8 أحرف.';
    }
    if (control.errors?.['maxlength']) {
      return 'الاسم طويل جداً.';
    }
    if (field === 'password_confirmation' && this.form.errors?.['passwordMismatch']) {
      return 'كلمتا المرور غير متطابقتين.';
    }
    return null;
  }
}
