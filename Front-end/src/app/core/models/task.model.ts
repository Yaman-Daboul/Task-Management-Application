export type TaskPriority = 'high' | 'medium' | 'low';

export interface Task {
  id: number;
  user_id: number;
  title: string;
  description: string | null;
  priority: TaskPriority;
  created_at: string;
  updated_at: string;
}

export interface CreateTaskPayload {
  title: string;
  description?: string | null;
  priority: TaskPriority;
}

export type UpdateTaskPayload = Partial<CreateTaskPayload>;

export type TaskSortDirection = 'asc' | 'desc';
