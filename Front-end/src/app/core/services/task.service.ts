import { Injectable, inject } from '@angular/core';
import { Observable, map } from 'rxjs';

import { API_ENDPOINTS } from '../config/api-endpoints';
import { CreateTaskPayload, Task, UpdateTaskPayload } from '../models/task.model';
import { ApiService } from './api.service';

/**
 * GET /tasks answers with `[tasks, user]`. This accepts that shape as well as a
 * plain array, so the frontend keeps working if the backend response is simplified.
 */
function extractTaskList(response: unknown): Task[] {
  if (!Array.isArray(response)) {
    return [];
  }
  return (Array.isArray(response[0]) ? response[0] : response) as Task[];
}

@Injectable({ providedIn: 'root' })
export class TaskService {
  private readonly api = inject(ApiService);

  getTasks(): Observable<Task[]> {
    return this.api.get<unknown>(API_ENDPOINTS.tasks.list).pipe(map(extractTaskList));
  }

  createTask(payload: CreateTaskPayload): Observable<Task> {
    return this.api
      .post<{ task: Task }>(API_ENDPOINTS.tasks.list, payload)
      .pipe(map((response) => response.task));
  }

  updateTask(taskId: number, payload: UpdateTaskPayload): Observable<Task> {
    return this.api.put<Task>(API_ENDPOINTS.tasks.detail(taskId), payload);
  }

  deleteTask(taskId: number): Observable<{ message: string }> {
    return this.api.delete<{ message: string }>(API_ENDPOINTS.tasks.detail(taskId));
  }
}
