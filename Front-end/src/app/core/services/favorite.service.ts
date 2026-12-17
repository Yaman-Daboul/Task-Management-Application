import { Injectable, inject } from '@angular/core';
import { Observable, map } from 'rxjs';

import { API_ENDPOINTS } from '../config/api-endpoints';
import { Task } from '../models/task.model';
import { ApiService } from './api.service';

@Injectable({ providedIn: 'root' })
export class FavoriteService {
  private readonly api = inject(ApiService);

  /** The backend returns a plain string (not an array) when there are no favorites. */
  getFavorites(): Observable<Task[]> {
    return this.api
      .get<unknown>(API_ENDPOINTS.tasks.favorites)
      .pipe(map((response) => (Array.isArray(response) ? (response as Task[]) : [])));
  }

  addFavorite(taskId: number): Observable<unknown> {
    return this.api.post<unknown>(API_ENDPOINTS.tasks.favorite(taskId));
  }

  removeFavorite(taskId: number): Observable<unknown> {
    return this.api.delete<unknown>(API_ENDPOINTS.tasks.favorite(taskId));
  }
}
