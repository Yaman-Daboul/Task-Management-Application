import { ChangeDetectionStrategy, Component, OnInit, computed, inject, signal } from '@angular/core';
import { FormBuilder, ReactiveFormsModule, Validators } from '@angular/forms';
import { Observable, switchMap } from 'rxjs';

import { Profile, UpdateProfilePayload } from '../../../core/models/user.model';
import { AuthService } from '../../../core/services/auth.service';
import { ProfileService } from '../../../core/services/profile.service';
import { AppIconComponent } from '../../../shared/components/app-icon/app-icon.component';
import { parseApiError } from '../../../shared/utils/api-error.util';

type ProfileField = 'phone' | 'address' | 'date_of_birth' | 'bio';

const PHONE_MAX_LENGTH = 15;
const ADDRESS_MAX_LENGTH = 100;
const MAX_IMAGE_BYTES = 2 * 1024 * 1024;
const ALLOWED_IMAGE_TYPES = ['image/png', 'image/jpeg', 'image/gif'];

/** Shows the user's profile; creates it (with the required image) the first time, and edits it afterwards. */
@Component({
  selector: 'app-profile-page',
  standalone: true,
  imports: [ReactiveFormsModule, AppIconComponent],
  changeDetection: ChangeDetectionStrategy.OnPush,
  templateUrl: './profile-page.component.html',
  styleUrl: './profile-page.component.scss',
})
export class ProfilePageComponent implements OnInit {
  private readonly auth = inject(AuthService);
  private readonly profileService = inject(ProfileService);
  private readonly formBuilder = inject(FormBuilder);

  protected readonly user = this.auth.currentUser;
  protected readonly phoneMaxLength = PHONE_MAX_LENGTH;
  protected readonly addressMaxLength = ADDRESS_MAX_LENGTH;

  protected readonly profile = signal<Profile | null>(null);
  protected readonly loading = signal(true);
  protected readonly loadError = signal<string | null>(null);

  protected readonly editing = signal(false);
  protected readonly saving = signal(false);
  protected readonly formError = signal<string | null>(null);
  protected readonly successMessage = signal<string | null>(null);
  private readonly serverFieldErrors = signal<Record<string, string>>({});

  protected readonly imageFile = signal<File | null>(null);
  protected readonly imageError = signal<string | null>(null);
  private readonly avatarFailed = signal(false);

  /** No profile yet: the page shows the "create profile" form. */
  protected readonly isCreating = computed(() => this.profile() === null);
  protected readonly showForm = computed(() => this.isCreating() || this.editing());

  protected readonly avatarUrl = computed(() =>
    this.avatarFailed() ? null : this.profileService.imageUrl(this.profile()?.image),
  );
  protected readonly avatarInitial = computed(() => this.user()?.name?.trim().charAt(0).toUpperCase() || '؟');
  protected readonly dateOfBirth = computed(() => this.profile()?.date_of_birth?.slice(0, 10) ?? null);

  protected readonly form = this.formBuilder.nonNullable.group({
    phone: ['', [Validators.required, Validators.maxLength(PHONE_MAX_LENGTH)]],
    address: ['', [Validators.maxLength(ADDRESS_MAX_LENGTH)]],
    date_of_birth: [''],
    bio: [''],
  });

  ngOnInit(): void {
    this.loadProfile();
  }

  protected loadProfile(): void {
    const userId = this.user()?.id;
    if (userId === undefined) {
      this.loadError.set('تعذّر تحديد المستخدم الحالي، سجّل الدخول مرة أخرى.');
      this.loading.set(false);
      return;
    }

    this.loading.set(true);
    this.loadError.set(null);

    this.profileService.getProfile(userId).subscribe({
      next: (profile) => {
        this.profile.set(profile);
        this.loading.set(false);
      },
      error: (error: unknown) => {
        this.loadError.set(parseApiError(error).message);
        this.loading.set(false);
      },
    });
  }

  protected startEditing(): void {
    const profile = this.profile();
    if (!profile) {
      return;
    }
    this.form.reset({
      phone: profile.phone ?? '',
      address: profile.address ?? '',
      date_of_birth: profile.date_of_birth?.slice(0, 10) ?? '',
      bio: profile.bio ?? '',
    });
    this.resetMessages();
    this.editing.set(true);
  }

  protected cancelEditing(): void {
    this.editing.set(false);
    this.imageFile.set(null);
    this.resetMessages();
  }

  protected onImageSelected(event: Event): void {
    const input = event.target as HTMLInputElement;
    const file = input.files?.[0] ?? null;
    this.imageFile.set(null);
    this.imageError.set(null);

    if (!file) {
      return;
    }
    if (!ALLOWED_IMAGE_TYPES.includes(file.type)) {
      this.imageError.set('الصيغ المسموحة: PNG أو JPG أو GIF.');
      input.value = '';
      return;
    }
    if (file.size > MAX_IMAGE_BYTES) {
      this.imageError.set('حجم الصورة يجب ألا يتجاوز 2 ميغابايت.');
      input.value = '';
      return;
    }
    this.imageFile.set(file);
  }

  protected onAvatarError(): void {
    this.avatarFailed.set(true);
  }

  protected submit(): void {
    const userId = this.user()?.id;
    const creating = this.isCreating();
    const image = this.imageFile();

    this.form.markAllAsTouched();
    if (creating && !image) {
      this.imageError.set('صورة الملف الشخصي مطلوبة.');
    }
    if (userId === undefined || this.form.invalid || (creating && !image) || this.saving()) {
      return;
    }

    this.saving.set(true);
    this.resetMessages();

    const values = this.form.getRawValue();
    const fields: UpdateProfilePayload = {
      phone: values.phone.trim(),
      address: values.address.trim(),
      date_of_birth: values.date_of_birth,
      bio: values.bio.trim(),
    };

    const request$ =
      creating && image
        ? this.profileService.createProfile(this.buildFormData(fields, image))
        : this.updateExistingProfile(userId, fields, image);

    request$.subscribe({
      next: (savedProfile) => {
        this.profile.set(savedProfile);
        this.avatarFailed.set(false);
        this.editing.set(false);
        this.imageFile.set(null);
        this.saving.set(false);
        this.successMessage.set(creating ? 'تم إنشاء الملف الشخصي بنجاح.' : 'تم حفظ التعديلات بنجاح.');
      },
      error: (error: unknown) => {
        const parsed = parseApiError(error);
        this.formError.set(parsed.message);
        this.serverFieldErrors.set(parsed.fields);
        this.saving.set(false);
      },
    });
  }

  protected fieldError(field: ProfileField): string | null {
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
    if (control.errors['maxlength']) {
      return `الحد الأقصى ${field === 'phone' ? PHONE_MAX_LENGTH : ADDRESS_MAX_LENGTH} حرفاً.`;
    }
    return null;
  }

  /** Cleared optional fields are sent as null (the backend clears them); a new image is uploaded afterwards. */
  private updateExistingProfile(userId: number, fields: UpdateProfilePayload, image: File | null): Observable<Profile> {
    const update$ = this.profileService.updateProfile(userId, {
      phone: fields.phone,
      address: fields.address || null,
      date_of_birth: fields.date_of_birth || null,
      bio: fields.bio || null,
    });

    return image ? update$.pipe(switchMap(() => this.profileService.updateProfileImage(image))) : update$;
  }

  /** Used when creating: the backend rejects empty strings, so empty optional fields are simply not sent. */
  private withoutEmptyFields(fields: UpdateProfilePayload): Record<string, string> {
    const result: Record<string, string> = {};
    for (const [key, value] of Object.entries(fields)) {
      if (value) {
        result[key] = value;
      }
    }
    return result;
  }

  private buildFormData(fields: UpdateProfilePayload, image: File): FormData {
    const formData = new FormData();
    for (const [key, value] of Object.entries(this.withoutEmptyFields(fields))) {
      formData.append(key, value);
    }
    formData.append('image', image);
    return formData;
  }

  private resetMessages(): void {
    this.formError.set(null);
    this.successMessage.set(null);
    this.serverFieldErrors.set({});
    this.imageError.set(null);
  }
}
