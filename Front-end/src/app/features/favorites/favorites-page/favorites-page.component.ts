import { ChangeDetectionStrategy, Component, OnInit, inject, signal } from '@angular/core';
import { RouterLink } from '@angular/router';

import { Task } from '../../../core/models/task.model';
import { FavoriteService } from '../../../core/services/favorite.service';
import { parseApiError } from '../../../shared/utils/api-error.util';
import { TaskCardComponent } from '../../tasks/task-card/task-card.component';

@Component({
  selector: 'app-favorites-page',
  standalone: true,
  imports: [RouterLink, TaskCardComponent],
  changeDetection: ChangeDetectionStrategy.OnPush,
  template: `
    <section>
      <header class="page-header">
        <div>
          <h1>المفضلة</h1>
          <p class="page-subtitle">المهام التي أضفتها إلى المفضلة.</p>
        </div>
      </header>

      @if (actionError(); as message) {
        <div class="alert alert--error" role="alert">{{ message }}</div>
      }

      @if (loading()) {
        <div class="state card" role="status">جارٍ تحميل المفضلة...</div>
      } @else if (loadError(); as message) {
        <div class="state card">
          <p class="state__error">{{ message }}</p>
          <button type="button" class="btn" (click)="loadFavorites()">إعادة المحاولة</button>
        </div>
      } @else if (favorites().length === 0) {
        <div class="state card">
          <h2>لا توجد مهام في المفضلة</h2>
          <p>اضغط على النجمة في أي مهمة لإضافتها هنا.</p>
          <a class="btn btn--primary" routerLink="/tasks">الانتقال إلى المهام</a>
        </div>
      } @else {
        <ul class="task-grid">
          @for (task of favorites(); track task.id) {
            <li>
              <app-task-card
                [task]="task"
                [isFavorite]="true"
                [editable]="false"
                (favoriteToggled)="removeFromFavorites($event)"
              />
            </li>
          }
        </ul>
      }
    </section>
  `,
  styles: `
    :host {
      display: block;
    }
  `,
})
export class FavoritesPageComponent implements OnInit {
  private readonly favoriteService = inject(FavoriteService);

  protected readonly favorites = signal<Task[]>([]);
  protected readonly loading = signal(true);
  protected readonly loadError = signal<string | null>(null);
  protected readonly actionError = signal<string | null>(null);

  ngOnInit(): void {
    this.loadFavorites();
  }

  protected loadFavorites(): void {
    this.loading.set(true);
    this.loadError.set(null);

    this.favoriteService.getFavorites().subscribe({
      next: (tasks) => {
        this.favorites.set(tasks);
        this.loading.set(false);
      },
      error: (error: unknown) => {
        this.loadError.set(parseApiError(error).message);
        this.loading.set(false);
      },
    });
  }

  /** Removes the task from the list immediately and restores it if the request fails. */
  protected removeFromFavorites(task: Task): void {
    const previous = this.favorites();
    this.favorites.set(previous.filter((item) => item.id !== task.id));
    this.actionError.set(null);

    this.favoriteService.removeFavorite(task.id).subscribe({
      error: (error: unknown) => {
        this.favorites.set(previous);
        this.actionError.set(parseApiError(error).message);
      },
    });
  }
}
