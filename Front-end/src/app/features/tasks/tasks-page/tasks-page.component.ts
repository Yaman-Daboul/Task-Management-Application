import { ChangeDetectionStrategy, Component, OnInit, computed, inject, signal } from '@angular/core';

import { Task, TaskPriority } from '../../../core/models/task.model';
import { FavoriteService } from '../../../core/services/favorite.service';
import { TaskService } from '../../../core/services/task.service';
import { AppIconComponent } from '../../../shared/components/app-icon/app-icon.component';
import { ConfirmDialogComponent } from '../../../shared/components/confirm-dialog/confirm-dialog.component';
import { parseApiError } from '../../../shared/utils/api-error.util';
import { PRIORITY_OPTIONS, PRIORITY_WEIGHT } from '../../../shared/utils/task-priority.util';
import { TaskCardComponent } from '../task-card/task-card.component';
import { TaskCategoriesDialogComponent } from '../task-categories-dialog/task-categories-dialog.component';
import { TaskFormDialogComponent } from '../task-form-dialog/task-form-dialog.component';

type PriorityFilter = TaskPriority | 'all';
type TaskSort = 'newest' | 'oldest' | 'priority-desc' | 'priority-asc';

const SORT_OPTIONS: readonly { value: TaskSort; label: string }[] = [
  { value: 'newest', label: 'الأحدث أولاً' },
  { value: 'oldest', label: 'الأقدم أولاً' },
  { value: 'priority-desc', label: 'الأولوية: الأعلى أولاً' },
  { value: 'priority-asc', label: 'الأولوية: الأدنى أولاً' },
];

const TASK_COMPARATORS: Record<TaskSort, (a: Task, b: Task) => number> = {
  newest: (a, b) => b.id - a.id,
  oldest: (a, b) => a.id - b.id,
  'priority-desc': (a, b) => PRIORITY_WEIGHT[b.priority] - PRIORITY_WEIGHT[a.priority] || b.id - a.id,
  'priority-asc': (a, b) => PRIORITY_WEIGHT[a.priority] - PRIORITY_WEIGHT[b.priority] || b.id - a.id,
};

@Component({
  selector: 'app-tasks-page',
  standalone: true,
  imports: [
    AppIconComponent,
    TaskCardComponent,
    TaskFormDialogComponent,
    TaskCategoriesDialogComponent,
    ConfirmDialogComponent,
  ],
  changeDetection: ChangeDetectionStrategy.OnPush,
  templateUrl: './tasks-page.component.html',
  styleUrl: './tasks-page.component.scss',
})
export class TasksPageComponent implements OnInit {
  private readonly taskService = inject(TaskService);
  private readonly favoriteService = inject(FavoriteService);

  protected readonly priorityOptions = PRIORITY_OPTIONS;
  protected readonly sortOptions = SORT_OPTIONS;

  // ---------- البيانات ----------
  protected readonly tasks = signal<Task[]>([]);
  protected readonly favoriteIds = signal<ReadonlySet<number>>(new Set());
  protected readonly loading = signal(true);
  protected readonly loadError = signal<string | null>(null);
  protected readonly actionError = signal<string | null>(null);

  // ---------- البحث والتصفية والترتيب ----------
  protected readonly searchTerm = signal('');
  protected readonly priorityFilter = signal<PriorityFilter>('all');
  protected readonly sortBy = signal<TaskSort>('newest');

  // ---------- النوافذ ----------
  protected readonly formOpen = signal(false);
  protected readonly editingTask = signal<Task | null>(null);
  protected readonly taskToDelete = signal<Task | null>(null);
  protected readonly taskForCategories = signal<Task | null>(null);
  protected readonly deleting = signal(false);

  protected readonly visibleTasks = computed(() => {
    const term = this.searchTerm().trim().toLowerCase();
    const priority = this.priorityFilter();

    const matching = this.tasks().filter((task) => {
      const matchesPriority = priority === 'all' || task.priority === priority;
      const matchesSearch =
        !term ||
        task.title.toLowerCase().includes(term) ||
        (task.description ?? '').toLowerCase().includes(term);
      return matchesPriority && matchesSearch;
    });

    return matching.sort(TASK_COMPARATORS[this.sortBy()]);
  });

  protected readonly counts = computed(() => {
    const all = this.tasks();
    return {
      total: all.length,
      high: all.filter((task) => task.priority === 'high').length,
      medium: all.filter((task) => task.priority === 'medium').length,
      low: all.filter((task) => task.priority === 'low').length,
    };
  });

  protected readonly hasActiveFilters = computed(
    () => this.searchTerm().trim() !== '' || this.priorityFilter() !== 'all',
  );

  ngOnInit(): void {
    this.loadTasks();
    this.loadFavorites();
  }

  protected loadTasks(): void {
    this.loading.set(true);
    this.loadError.set(null);

    this.taskService.getTasks().subscribe({
      next: (tasks) => {
        this.tasks.set(tasks);
        this.loading.set(false);
      },
      error: (error: unknown) => {
        this.loadError.set(parseApiError(error).message);
        this.loading.set(false);
      },
    });
  }

  /** Favorites are secondary: if loading them fails the tasks are still usable. */
  private loadFavorites(): void {
    this.favoriteService.getFavorites().subscribe({
      next: (favorites) => this.favoriteIds.set(new Set(favorites.map((task) => task.id))),
      error: () => this.favoriteIds.set(new Set()),
    });
  }

  // ---------- أدوات التحكم ----------
  protected onSearch(value: string): void {
    this.searchTerm.set(value);
  }

  protected onPriorityFilterChange(value: string): void {
    this.priorityFilter.set(value as PriorityFilter);
  }

  protected onSortChange(value: string): void {
    this.sortBy.set(value as TaskSort);
  }

  protected resetFilters(): void {
    this.searchTerm.set('');
    this.priorityFilter.set('all');
  }

  // ---------- المفضلة ----------
  protected toggleFavorite(task: Task): void {
    const wasFavorite = this.favoriteIds().has(task.id);
    this.setFavorite(task.id, !wasFavorite);
    this.actionError.set(null);

    const request$ = wasFavorite
      ? this.favoriteService.removeFavorite(task.id)
      : this.favoriteService.addFavorite(task.id);

    request$.subscribe({
      error: (error: unknown) => {
        this.setFavorite(task.id, wasFavorite);
        this.actionError.set(parseApiError(error).message);
      },
    });
  }

  private setFavorite(taskId: number, isFavorite: boolean): void {
    this.favoriteIds.update((current) => {
      const next = new Set(current);
      if (isFavorite) {
        next.add(taskId);
      } else {
        next.delete(taskId);
      }
      return next;
    });
  }

  // ---------- التصنيفات ----------
  protected openCategoriesDialog(task: Task): void {
    this.taskForCategories.set(task);
  }

  protected closeCategoriesDialog(): void {
    this.taskForCategories.set(null);
  }

  // ---------- إنشاء وتعديل ----------
  protected openCreateDialog(): void {
    this.actionError.set(null);
    this.editingTask.set(null);
    this.formOpen.set(true);
  }

  protected openEditDialog(task: Task): void {
    this.actionError.set(null);
    this.editingTask.set(task);
    this.formOpen.set(true);
  }

  protected closeFormDialog(): void {
    this.formOpen.set(false);
    this.editingTask.set(null);
  }

  protected onTaskSaved(savedTask: Task): void {
    this.tasks.update((current) => {
      const exists = current.some((task) => task.id === savedTask.id);
      return exists
        ? current.map((task) => (task.id === savedTask.id ? savedTask : task))
        : [...current, savedTask];
    });
    this.closeFormDialog();
  }

  // ---------- حذف ----------
  protected askToDelete(task: Task): void {
    this.actionError.set(null);
    this.taskToDelete.set(task);
  }

  protected cancelDelete(): void {
    if (!this.deleting()) {
      this.taskToDelete.set(null);
    }
  }

  protected confirmDelete(): void {
    const task = this.taskToDelete();
    if (!task || this.deleting()) {
      return;
    }

    this.deleting.set(true);
    this.taskService.deleteTask(task.id).subscribe({
      next: () => {
        this.tasks.update((current) => current.filter((item) => item.id !== task.id));
        this.setFavorite(task.id, false);
        this.taskToDelete.set(null);
        this.deleting.set(false);
      },
      error: (error: unknown) => {
        this.actionError.set(parseApiError(error).message);
        this.taskToDelete.set(null);
        this.deleting.set(false);
      },
    });
  }
}
