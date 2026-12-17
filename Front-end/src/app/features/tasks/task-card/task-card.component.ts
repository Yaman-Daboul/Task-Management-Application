import { ChangeDetectionStrategy, Component, computed, input, output } from '@angular/core';

import { Task } from '../../../core/models/task.model';
import { AppIconComponent } from '../../../shared/components/app-icon/app-icon.component';
import { priorityLabel } from '../../../shared/utils/task-priority.util';

/**
 * One task as a card. Which buttons appear is controlled by inputs, so the same
 * card serves the tasks page (full actions), favorites and category views (read-only).
 */
@Component({
  selector: 'app-task-card',
  standalone: true,
  imports: [AppIconComponent],
  changeDetection: ChangeDetectionStrategy.OnPush,
  template: `
    <article class="task-card card">
      <div class="task-card__top">
        <h3 class="task-card__title">{{ task().title }}</h3>
        <span class="badge" [attr.data-priority]="task().priority">{{ priorityText() }}</span>
      </div>

      @if (task().description) {
        <p class="task-card__description">{{ task().description }}</p>
      }

      <footer class="task-card__footer">
        <time class="task-card__date">{{ createdDate() }}</time>

        <div class="task-card__actions">
          @if (favoriteToggle()) {
            <button
              type="button"
              class="icon-btn icon-btn--star"
              [class.icon-btn--active]="isFavorite()"
              [attr.aria-pressed]="isFavorite()"
              [attr.aria-label]="isFavorite() ? 'إزالة من المفضلة' : 'إضافة إلى المفضلة'"
              [attr.title]="isFavorite() ? 'إزالة من المفضلة' : 'إضافة إلى المفضلة'"
              (click)="favoriteToggled.emit(task())"
            >
              <app-icon name="star" [filled]="isFavorite()" />
            </button>
          }

          @if (editable()) {
            <button
              type="button"
              class="icon-btn"
              aria-label="تصنيفات المهمة"
              title="التصنيفات"
              (click)="categoriesRequested.emit(task())"
            >
              <app-icon name="tag" />
            </button>
            <button type="button" class="icon-btn" aria-label="تعديل المهمة" title="تعديل" (click)="edit.emit(task())">
              <app-icon name="edit" />
            </button>
            <button
              type="button"
              class="icon-btn icon-btn--danger"
              aria-label="حذف المهمة"
              title="حذف"
              (click)="remove.emit(task())"
            >
              <app-icon name="trash" />
            </button>
          }
        </div>
      </footer>
    </article>
  `,
  styles: `
    :host {
      display: block;
      height: 100%;
    }

    .task-card {
      display: flex;
      flex-direction: column;
      gap: 0.6rem;
      height: 100%;
    }

    .task-card__top {
      display: flex;
      align-items: flex-start;
      justify-content: space-between;
      gap: 0.75rem;
    }

    .task-card__title {
      margin: 0;
      font-size: 1.05rem;
      overflow-wrap: anywhere;
    }

    .task-card__description {
      margin: 0;
      color: var(--color-text-muted);
      overflow-wrap: anywhere;
    }

    .task-card__footer {
      display: flex;
      align-items: center;
      justify-content: space-between;
      gap: 0.5rem;
      margin-top: auto;
      padding-top: 0.6rem;
      border-top: 1px solid var(--color-border);
    }

    .task-card__date {
      color: var(--color-text-muted);
      font-size: 0.82rem;
    }

    .task-card__actions {
      display: flex;
      gap: 0.25rem;
    }

    .badge {
      flex: none;
      padding: 0.15rem 0.6rem;
      font-size: 0.78rem;
      font-weight: 700;
      border: 1px solid currentColor;
      border-radius: 999px;
      background: color-mix(in srgb, currentColor 10%, transparent);
    }

    .badge[data-priority='high'] {
      color: var(--color-danger);
    }

    .badge[data-priority='medium'] {
      color: var(--color-warning);
    }

    .badge[data-priority='low'] {
      color: var(--color-success);
    }

    .icon-btn {
      display: inline-flex;
      padding: 0.4rem;
      color: var(--color-text-muted);
      background: transparent;
      border: 1px solid transparent;
      border-radius: var(--radius-sm);
      cursor: pointer;
      transition:
        background-color var(--transition),
        color var(--transition);
    }

    .icon-btn:hover {
      color: var(--color-text);
      background: var(--color-surface-alt);
    }

    .icon-btn--danger:hover {
      color: var(--color-danger);
    }

    .icon-btn--star.icon-btn--active {
      color: var(--color-warning);
    }
  `,
})
export class TaskCardComponent {
  readonly task = input.required<Task>();
  readonly isFavorite = input(false);
  /** Shows the favorite star button. */
  readonly favoriteToggle = input(true);
  /** Shows the categories, edit and delete buttons. */
  readonly editable = input(true);

  readonly edit = output<Task>();
  readonly remove = output<Task>();
  readonly categoriesRequested = output<Task>();
  readonly favoriteToggled = output<Task>();

  protected readonly priorityText = computed(() => priorityLabel(this.task().priority));

  protected readonly createdDate = computed(() => {
    const parsed = new Date(this.task().created_at);
    return Number.isNaN(parsed.getTime())
      ? ''
      : new Intl.DateTimeFormat('ar', { dateStyle: 'medium' }).format(parsed);
  });
}
