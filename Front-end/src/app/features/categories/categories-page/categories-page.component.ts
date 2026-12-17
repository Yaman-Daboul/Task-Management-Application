import { ChangeDetectionStrategy, Component, OnInit, inject, signal } from '@angular/core';
import { FormControl, ReactiveFormsModule, Validators } from '@angular/forms';

import { Category } from '../../../core/models/category.model';
import { Task } from '../../../core/models/task.model';
import { CategoryService } from '../../../core/services/category.service';
import { AppIconComponent } from '../../../shared/components/app-icon/app-icon.component';
import { parseApiError } from '../../../shared/utils/api-error.util';
import { TaskCardComponent } from '../../tasks/task-card/task-card.component';

const NAME_MAX_LENGTH = 50;

@Component({
  selector: 'app-categories-page',
  standalone: true,
  imports: [ReactiveFormsModule, AppIconComponent, TaskCardComponent],
  changeDetection: ChangeDetectionStrategy.OnPush,
  template: `
    <section>
      <header class="page-header">
        <div>
          <h1>التصنيفات</h1>
          <p class="page-subtitle">أنشئ تصنيفات واعرض المهام التابعة لكل تصنيف.</p>
        </div>
      </header>

      <form class="create-form card" (submit)="$event.preventDefault(); createCategory()" novalidate>
        <div class="create-form__row">
          <input
            type="text"
            class="form-control"
            placeholder="اسم التصنيف الجديد"
            aria-label="اسم التصنيف الجديد"
            [formControl]="nameControl"
            [attr.maxlength]="nameMaxLength"
          />
          <button type="submit" class="btn btn--primary" [disabled]="creating()">
            <app-icon name="plus" />
            {{ creating() ? 'جارٍ الإضافة...' : 'إضافة تصنيف' }}
          </button>
        </div>
        @if (createError(); as message) {
          <small class="form-error">{{ message }}</small>
        }
      </form>

      @if (loading()) {
        <div class="state card" role="status">جارٍ تحميل التصنيفات...</div>
      } @else if (loadError(); as message) {
        <div class="state card">
          <p class="state__error">{{ message }}</p>
          <button type="button" class="btn" (click)="loadCategories()">إعادة المحاولة</button>
        </div>
      } @else if (categories().length === 0) {
        <div class="state card">
          <h2>لا توجد تصنيفات بعد</h2>
          <p>أضف أول تصنيف من الحقل أعلاه.</p>
        </div>
      } @else {
        <ul class="chips" aria-label="قائمة التصنيفات">
          @for (category of categories(); track category.id) {
            <li>
              <button
                type="button"
                class="chip"
                [class.chip--active]="selected()?.id === category.id"
                [attr.aria-pressed]="selected()?.id === category.id"
                (click)="selectCategory(category)"
              >
                <app-icon name="tag" />
                {{ category.name }}
              </button>
            </li>
          }
        </ul>

        @if (selected(); as category) {
          <h2 class="tasks-title">مهام التصنيف: {{ category.name }}</h2>

          @if (tasksLoading()) {
            <div class="state card" role="status">جارٍ تحميل المهام...</div>
          } @else if (tasksError(); as message) {
            <div class="state card">
              <p class="state__error">{{ message }}</p>
              <button type="button" class="btn" (click)="selectCategory(category)">إعادة المحاولة</button>
            </div>
          } @else if (selectedTasks().length === 0) {
            <div class="state card">
              <p>لا توجد مهام في هذا التصنيف. يمكنك إضافة تصنيف لمهمة من صفحة المهام.</p>
            </div>
          } @else {
            <ul class="task-grid">
              @for (task of selectedTasks(); track task.id) {
                <li>
                  <app-task-card [task]="task" [favoriteToggle]="false" [editable]="false" />
                </li>
              }
            </ul>
          }
        } @else {
          <p class="hint">اختر تصنيفاً لعرض مهامه.</p>
        }
      }
    </section>
  `,
  styles: `
    :host {
      display: block;
    }

    .create-form {
      margin-bottom: 1.25rem;
    }

    .create-form__row {
      display: flex;
      flex-wrap: wrap;
      gap: 0.75rem;
    }

    .create-form__row .form-control {
      flex: 1 1 220px;
      width: auto;
    }

    .chips {
      display: flex;
      flex-wrap: wrap;
      gap: 0.5rem;
      margin: 0 0 1.5rem;
      padding: 0;
      list-style: none;
    }

    .chip {
      display: inline-flex;
      align-items: center;
      gap: 0.4rem;
      padding: 0.4rem 0.9rem;
      font: inherit;
      font-weight: 600;
      color: var(--color-text);
      background: var(--color-surface);
      border: 1px solid var(--color-border);
      border-radius: 999px;
      cursor: pointer;
      transition:
        background-color var(--transition),
        border-color var(--transition);
    }

    .chip:hover {
      border-color: var(--color-primary);
    }

    .chip--active {
      color: var(--color-primary);
      background: var(--color-primary-soft);
      border-color: var(--color-primary);
    }

    .tasks-title {
      margin-bottom: 1rem;
      font-size: 1.15rem;
    }

    .hint {
      color: var(--color-text-muted);
    }
  `,
})
export class CategoriesPageComponent implements OnInit {
  private readonly categoryService = inject(CategoryService);

  protected readonly nameMaxLength = NAME_MAX_LENGTH;
  protected readonly nameControl = new FormControl('', {
    nonNullable: true,
    validators: [Validators.required, Validators.maxLength(NAME_MAX_LENGTH)],
  });

  protected readonly categories = signal<Category[]>([]);
  protected readonly loading = signal(true);
  protected readonly loadError = signal<string | null>(null);

  protected readonly creating = signal(false);
  protected readonly createError = signal<string | null>(null);

  protected readonly selected = signal<Category | null>(null);
  protected readonly selectedTasks = signal<Task[]>([]);
  protected readonly tasksLoading = signal(false);
  protected readonly tasksError = signal<string | null>(null);

  ngOnInit(): void {
    this.loadCategories();
  }

  protected loadCategories(): void {
    this.loading.set(true);
    this.loadError.set(null);

    this.categoryService.getCategories().subscribe({
      next: (categories) => {
        this.categories.set(Array.isArray(categories) ? categories : []);
        this.loading.set(false);
      },
      error: (error: unknown) => {
        this.loadError.set(parseApiError(error).message);
        this.loading.set(false);
      },
    });
  }

  protected createCategory(): void {
    const name = this.nameControl.value.trim();
    if (!name) {
      this.createError.set('اسم التصنيف مطلوب.');
      return;
    }
    if (name.length > NAME_MAX_LENGTH || this.creating()) {
      this.createError.set(`الحد الأقصى ${NAME_MAX_LENGTH} حرفاً.`);
      return;
    }

    this.creating.set(true);
    this.createError.set(null);

    this.categoryService.createCategory(name).subscribe({
      next: (category) => {
        this.categories.update((current) =>
          [...current, category].sort((a, b) => a.name.localeCompare(b.name, 'ar')),
        );
        this.nameControl.reset('');
        this.creating.set(false);
      },
      error: (error: unknown) => {
        const parsed = parseApiError(error);
        this.createError.set(parsed.fields['name'] ?? parsed.message);
        this.creating.set(false);
      },
    });
  }

  protected selectCategory(category: Category): void {
    this.selected.set(category);
    this.selectedTasks.set([]);
    this.tasksLoading.set(true);
    this.tasksError.set(null);

    this.categoryService.getCategoryTasks(category.id).subscribe({
      next: (tasks) => {
        // Ignore the answer if the user already picked another category.
        if (this.selected()?.id !== category.id) {
          return;
        }
        this.selectedTasks.set(Array.isArray(tasks) ? tasks : []);
        this.tasksLoading.set(false);
      },
      error: (error: unknown) => {
        if (this.selected()?.id !== category.id) {
          return;
        }
        this.tasksError.set(parseApiError(error).message);
        this.tasksLoading.set(false);
      },
    });
  }
}
