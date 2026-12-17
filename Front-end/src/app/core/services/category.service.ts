import { Injectable, inject } from '@angular/core';
import { Observable } from 'rxjs';

import { API_ENDPOINTS } from '../config/api-endpoints';
import { Category } from '../models/category.model';
import { Task } from '../models/task.model';
import { ApiService } from './api.service';

@Injectable({ providedIn: 'root' })
export class CategoryService {
  private readonly api = inject(ApiService);

  getCategories(): Observable<Category[]> {
    return this.api.get<Category[]>(API_ENDPOINTS.categories.list);
  }

  createCategory(name: string): Observable<Category> {
    return this.api.post<Category>(API_ENDPOINTS.categories.list, { name });
  }

  getCategoryTasks(categoryId: number): Observable<Task[]> {
    return this.api.get<Task[]>(API_ENDPOINTS.categories.tasks(categoryId));
  }

  getTaskCategories(taskId: number): Observable<Category[]> {
    return this.api.get<Category[]>(API_ENDPOINTS.tasks.categories(taskId));
  }

  /** Attaches a category to a task (attaching the same category twice is ignored by the backend). */
  addCategoryToTask(taskId: number, categoryId: number): Observable<unknown> {
    return this.api.post<unknown>(API_ENDPOINTS.tasks.categories(taskId), { category_id: categoryId });
  }

  removeCategoryFromTask(taskId: number, categoryId: number): Observable<unknown> {
    return this.api.delete<unknown>(API_ENDPOINTS.tasks.category(taskId, categoryId));
  }
}
