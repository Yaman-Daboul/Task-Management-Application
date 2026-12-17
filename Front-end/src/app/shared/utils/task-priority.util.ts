import { TaskPriority } from '../../core/models/task.model';

export interface PriorityOption {
  value: TaskPriority;
  label: string;
}

/** Display order: highest priority first. */
export const PRIORITY_OPTIONS: readonly PriorityOption[] = [
  { value: 'high', label: 'عالية' },
  { value: 'medium', label: 'متوسطة' },
  { value: 'low', label: 'منخفضة' },
];

/** Numeric weight used for sorting (higher = more important). */
export const PRIORITY_WEIGHT: Record<TaskPriority, number> = {
  high: 3,
  medium: 2,
  low: 1,
};

export function priorityLabel(priority: TaskPriority): string {
  return PRIORITY_OPTIONS.find((option) => option.value === priority)?.label ?? priority;
}
