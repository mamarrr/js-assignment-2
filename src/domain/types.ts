export type TaskStatus = 'todo' | 'in_progress' | 'completed';

export type RecurrenceFrequency = 'daily' | 'weekly' | 'monthly';

export interface RecurrenceRule {
  frequency: RecurrenceFrequency;
  interval: number;
}

export interface TaskRecord {
  id: string;
  title: string;
  description: string;
  status: TaskStatus;
  priorityId: string | null;
  categoryId: string | null;
  dueDate: string | null;
  tags: string[];
  dependencies: string[];
  recurrence: RecurrenceRule | null;
  blocked: boolean;
  createdAt: string;
  updatedAt: string;
}

export interface CategoryRecord {
  id: string;
  name: string;
  createdAt: string;
  updatedAt: string;
}

export interface PriorityRecord {
  id: string;
  name: string;
  level: number;
  createdAt: string;
  updatedAt: string;
}

export interface TaskQuery {
  status?: TaskStatus;
  categoryId?: string;
  priorityId?: string;
  search?: string;
  tag?: string;
  sortBy?: 'title' | 'dueDate' | 'createdAt' | 'updatedAt' | 'status';
  sortDirection?: 'asc' | 'desc';
}

export interface CreateTaskInput {
  title: string;
  description?: string;
  priorityId?: string | null;
  categoryId?: string | null;
  dueDate?: string | null;
  tags?: string[];
  dependencies?: string[];
  recurrence?: RecurrenceRule | null;
}

export interface UpdateTaskInput extends Partial<CreateTaskInput> {
  status?: TaskStatus;
}

export interface TaskStatistics {
  total: number;
  byStatus: Record<TaskStatus, number>;
  byPriority: Record<string, number>;
  byCategory: Record<string, number>;
}

