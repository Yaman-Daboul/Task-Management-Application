import { ChangeDetectionStrategy, Component, OnInit, computed, inject, input, output, signal } from '@angular/core';
import { forkJoin } from 'rxjs';

import { Category } from '../../../core/models/category.model';
import { Task } from '../../../core/models/task.model';
import { CategoryService } from '../../../core/services/category.service';
import { ModalComponent } from '../../../shared/components/modal/modal.component';
import { parseApiError } from '../../../shared/utils/api-error.util';

/** Shows the categories of a task and lets the user attach more (the API has no detach endpoint). */
@Component({
  selector: 'app-task-categories-dialog',
  standalone: true,
  imports: [ModalComponent],
  changeDetection: ChangeDetectionStrategy.OnPush,
  template: `
    <app-modal [title]="'تصنيفات المهمة: ' + task().title" (closed)="closed.emit()">
      @if (loading()) {
        <p class="muted">جارٍ التحميل...</p>
      } @else if (loadError(); as message) {
        <div class="alert alert--error" role="alert">{{ message }}</div>
      } @else {
        @if (actionError(); as message) {
          <div class="alert alert--error" role="alert">{{ message }}</div>
        }

        <h3 class="section-title">التصنيفات الحالية</h3>
        @if (attached().length > 0) {
          <ul class="chips">
            @for (category of attached(); track category.id) {
              <li class="chip">
                {{ category.name }}
                <button
                  type="button"
                  class="chip__remove"
                  [attr.aria-label]="'إزالة التصنيف ' + category.name"
                  [disabled]="removingId() === category.id"
                  (click)="removeCategory(category)"
                >
                  ×
                </button>
              </li>
            }
          </ul>
        } @else {
          <p class="muted">لا توجد تصنيفات لهذه المهمة.</p>
        }

        <h3 class="section-title">إضافة تصنيف</h3>
        @if (available().length > 0) {
          <div class="add-row">
            <select #categorySelect class="form-control" aria-label="اختر تصنيفاً">
              @for (category of available(); track category.id) {
                <option [value]="category.id">{{ category.name }}</option>
              }
            </select>
            <button
              type="button"
              class="btn btn--primary"
              [disabled]="adding()"
              (click)="addCategory(categorySelect.value)"
            >
              {{ adding() ? 'جارٍ الإضافة...' : 'إضافة' }}
            </button>
          </div>
        } @else {
          <p class="muted">
            {{ allCategories().length > 0 ? 'كل التصنيفات مضافة بالفعل.' : 'لا توجد تصنيفات بعد. أنشئ تصنيفاً من صفحة التصنيفات.' }}
          </p>
        }
      }
    </app-modal>
  `,
  styles: `
    .muted {
      margin: 0 0 1rem;
      color: var(--color-text-muted);
    }

    .section-title {
      margin: 0 0 0.5rem;
      font-size: 0.95rem;
    }

    .chips {
      display: flex;
      flex-wrap: wrap;
      gap: 0.5rem;
      margin: 0 0 1.25rem;
      padding: 0;
      list-style: none;
    }

    .chip {
      display: inline-flex;
      align-items: center;
      gap: 0.4rem;
      padding: 0.25rem 0.8rem;
      font-size: 0.88rem;
      font-weight: 600;
      color: var(--color-primary);
      background: var(--color-primary-soft);
      border: 1px solid var(--color-border);
      border-radius: 999px;
    }

    .chip__remove {
      padding: 0 0.2rem;
      font: inherit;
      font-size: 1.1rem;
      line-height: 1;
      color: var(--color-text-muted);
      background: transparent;
      border: 0;
      cursor: pointer;
    }

    .chip__remove:hover:not(:disabled) {
      color: var(--color-danger);
    }

    .add-row {
      display: flex;
      gap: 0.5rem;
    }
  `,
})
export class TaskCategoriesDialogComponent implements OnInit {
  private readonly categoryService = inject(CategoryService);

  readonly task = input.required<Task>();
  readonly closed = output<void>();

  protected readonly loading = signal(true);
  protected readonly loadError = signal<string | null>(null);
  protected readonly actionError = signal<string | null>(null);
  protected readonly adding = signal(false);
  protected readonly removingId = signal<number | null>(null);

  protected readonly attached = signal<Category[]>([]);
  protected readonly allCategories = signal<Category[]>([]);

  protected readonly available = computed(() => {
    const attachedIds = new Set(this.attached().map((category) => category.id));
    return this.allCategories().filter((category) => !attachedIds.has(category.id));
  });

  ngOnInit(): void {
    forkJoin([
      this.categoryService.getTaskCategories(this.task().id),
      this.categoryService.getCategories(),
    ]).subscribe({
      next: ([attached, all]) => {
        this.attached.set(Array.isArray(attached) ? attached : []);
        this.allCategories.set(Array.isArray(all) ? all : []);
        this.loading.set(false);
      },
      error: (error: unknown) => {
        this.loadError.set(parseApiError(error).message);
        this.loading.set(false);
      },
    });
  }

  protected removeCategory(category: Category): void {
    if (this.removingId() !== null) {
      return;
    }

    this.removingId.set(category.id);
    this.actionError.set(null);

    this.categoryService.removeCategoryFromTask(this.task().id, category.id).subscribe({
      next: () => {
        this.attached.update((current) => current.filter((item) => item.id !== category.id));
        this.removingId.set(null);
      },
      error: (error: unknown) => {
        this.actionError.set(parseApiError(error).message);
        this.removingId.set(null);
      },
    });
  }

  protected addCategory(value: string): void {
    const category = this.allCategories().find((item) => item.id === Number(value));
    if (!category || this.adding()) {
      return;
    }

    this.adding.set(true);
    this.actionError.set(null);

    this.categoryService.addCategoryToTask(this.task().id, category.id).subscribe({
      next: () => {
        this.attached.update((current) => [...current, category]);
        this.adding.set(false);
      },
      error: (error: unknown) => {
        this.actionError.set(parseApiError(error).message);
        this.adding.set(false);
      },
    });
  }
}
