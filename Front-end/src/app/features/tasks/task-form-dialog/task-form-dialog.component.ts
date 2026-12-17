import { ChangeDetectionStrategy, Component, OnInit, inject, input, output, signal } from '@angular/core';
import { FormBuilder, ReactiveFormsModule, Validators } from '@angular/forms';

import { Task, TaskPriority } from '../../../core/models/task.model';
import { TaskService } from '../../../core/services/task.service';
import { ModalComponent } from '../../../shared/components/modal/modal.component';
import { parseApiError } from '../../../shared/utils/api-error.util';
import { PRIORITY_OPTIONS } from '../../../shared/utils/task-priority.util';

type TaskFormField = 'title' | 'description' | 'priority';

const TITLE_MAX_LENGTH = 40;
const DESCRIPTION_MAX_LENGTH = 100;

/** Create / edit dialog. Pass `task` to edit, leave it empty to create. */
@Component({
  selector: 'app-task-form-dialog',
  standalone: true,
  imports: [ReactiveFormsModule, ModalComponent],
  changeDetection: ChangeDetectionStrategy.OnPush,
  template: `
    <app-modal [title]="task() ? 'تعديل المهمة' : 'مهمة جديدة'" (closed)="closed.emit()">
      @if (errorMessage(); as message) {
        <div class="alert alert--error" role="alert">{{ message }}</div>
      }

      <form [formGroup]="form" (ngSubmit)="submit()" novalidate>
        <div class="form-field">
          <label for="task-title">العنوان</label>
          <input
            id="task-title"
            type="text"
            class="form-control"
            formControlName="title"
            [attr.maxlength]="titleMaxLength"
            autofocus
          />
          @if (fieldError('title'); as error) {
            <small class="form-error">{{ error }}</small>
          }
        </div>

        <div class="form-field">
          <label for="task-description">الوصف (اختياري)</label>
          <textarea
            id="task-description"
            class="form-control"
            rows="3"
            formControlName="description"
            [attr.maxlength]="descriptionMaxLength"
          ></textarea>
          <small class="counter">{{ form.controls.description.value.length }} / {{ descriptionMaxLength }}</small>
          @if (fieldError('description'); as error) {
            <small class="form-error">{{ error }}</small>
          }
        </div>

        <div class="form-field">
          <label for="task-priority">الأولوية</label>
          <select id="task-priority" class="form-control" formControlName="priority">
            @for (option of priorityOptions; track option.value) {
              <option [value]="option.value">{{ option.label }}</option>
            }
          </select>
          @if (fieldError('priority'); as error) {
            <small class="form-error">{{ error }}</small>
          }
        </div>

        <div class="dialog-actions">
          <button type="button" class="btn" [disabled]="submitting()" (click)="closed.emit()">إلغاء</button>
          <button type="submit" class="btn btn--primary" [disabled]="submitting()">
            {{ submitting() ? 'جارٍ الحفظ...' : task() ? 'حفظ التعديلات' : 'إضافة المهمة' }}
          </button>
        </div>
      </form>
    </app-modal>
  `,
  styles: `
    .counter {
      align-self: flex-end;
      color: var(--color-text-muted);
      font-size: 0.78rem;
    }

    .dialog-actions {
      display: flex;
      justify-content: flex-end;
      gap: 0.5rem;
      margin-top: 0.5rem;
    }
  `,
})
export class TaskFormDialogComponent implements OnInit {
  private readonly formBuilder = inject(FormBuilder);
  private readonly taskService = inject(TaskService);

  /** The task being edited, or null when creating a new one. */
  readonly task = input<Task | null>(null);

  readonly saved = output<Task>();
  readonly closed = output<void>();

  protected readonly priorityOptions = PRIORITY_OPTIONS;
  protected readonly titleMaxLength = TITLE_MAX_LENGTH;
  protected readonly descriptionMaxLength = DESCRIPTION_MAX_LENGTH;

  protected readonly submitting = signal(false);
  protected readonly errorMessage = signal<string | null>(null);
  private readonly serverFieldErrors = signal<Record<string, string>>({});

  protected readonly form = this.formBuilder.nonNullable.group({
    title: ['', [Validators.required, Validators.maxLength(TITLE_MAX_LENGTH)]],
    description: ['', [Validators.maxLength(DESCRIPTION_MAX_LENGTH)]],
    priority: ['medium' as TaskPriority, [Validators.required]],
  });

  ngOnInit(): void {
    const task = this.task();
    if (task) {
      this.form.patchValue({
        title: task.title,
        description: task.description ?? '',
        priority: task.priority,
      });
    }
  }

  protected submit(): void {
    this.form.markAllAsTouched();
    if (this.form.invalid || this.submitting()) {
      return;
    }

    this.submitting.set(true);
    this.errorMessage.set(null);
    this.serverFieldErrors.set({});

    const { title, description, priority } = this.form.getRawValue();
    const trimmedTitle = title.trim();
    const trimmedDescription = description.trim();
    const editedTask = this.task();

    const request$ = editedTask
      ? this.taskService.updateTask(editedTask.id, {
          title: trimmedTitle,
          description: trimmedDescription || null,
          priority,
        })
      : this.taskService.createTask({
          title: trimmedTitle,
          ...(trimmedDescription ? { description: trimmedDescription } : {}),
          priority,
        });

    request$.subscribe({
      next: (savedTask) => this.saved.emit(savedTask),
      error: (error: unknown) => {
        const parsed = parseApiError(error);
        this.errorMessage.set(parsed.message);
        this.serverFieldErrors.set(parsed.fields);
        this.submitting.set(false);
      },
    });
  }

  protected fieldError(field: TaskFormField): string | null {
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
      return `الحد الأقصى ${field === 'title' ? TITLE_MAX_LENGTH : DESCRIPTION_MAX_LENGTH} حرفاً.`;
    }
    return null;
  }
}
