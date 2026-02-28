import { DependencyError, NotFoundError, ValidationError } from '../domain/errors';
import { Task } from '../domain/models/Task';
import {
  normalizeTags,
  validateCreateTaskInput,
  validateUpdateTaskInput,
} from '../domain/validation';
import type {
  CreateTaskInput,
  TaskQuery,
  TaskRecord,
  TaskStatistics,
  UpdateTaskInput,
} from '../domain/types';
import { TaskRepository } from '../repositories/taskRepository';
import { groupBy, sortBy } from '../utils/collection';
import { addRecurrence, nowIso } from '../utils/date';

const createId = (): string => crypto.randomUUID();

interface NormalizedQuery {
  status?: TaskQuery['status'];
  categoryId?: string;
  priorityId?: string;
  search: string;
  tag?: string;
  sortBy: NonNullable<TaskQuery['sortBy']>;
  sortDirection: NonNullable<TaskQuery['sortDirection']>;
}

const normalizeQuery = (query: TaskQuery): NormalizedQuery => ({
  status: query.status ?? undefined,
  categoryId: query.categoryId ?? undefined,
  priorityId: query.priorityId ?? undefined,
  search: query.search?.trim().toLowerCase() ?? '',
  tag: query.tag ?? undefined,
  sortBy: query.sortBy ?? 'createdAt',
  sortDirection: query.sortDirection ?? 'desc',
});

export class TaskService {
  private readonly repository: TaskRepository;

  public constructor(repository: TaskRepository) {
    this.repository = repository;
  }

  public async create(input: CreateTaskInput): Promise<Task> {
    validateCreateTaskInput(input);

    const id = createId();
    const dependencies = [...new Set(input.dependencies ?? [])];
    await this.ensureDependenciesValid(id, dependencies);

    const timestamp = nowIso();
    const record: TaskRecord = {
      id,
      title: input.title.trim(),
      description: input.description?.trim() ?? '',
      status: 'todo',
      priorityId: input.priorityId ?? null,
      categoryId: input.categoryId ?? null,
      dueDate: input.dueDate ?? null,
      tags: normalizeTags(input.tags),
      dependencies,
      recurrence: input.recurrence ?? null,
      blocked: false,
      createdAt: timestamp,
      updatedAt: timestamp,
    };

    const created = await this.repository.create(record);
    return new Task(created);
  }

  public async getById(id: string): Promise<Task> {
    const task = await this.repository.getById(id);
    if (!task) {
      throw new NotFoundError(`Task ${id} was not found.`);
    }

    const blockedTask = await this.computeBlockedForTask(task);
    return new Task(blockedTask);
  }

  public async list(query: TaskQuery = {}): Promise<Task[]> {
    const constrained = await this.repository.query(query);
    const all = await this.repository.list();
    const taskMap = new Map(all.map((task) => [task.id, task]));

    const computed = constrained.map((task) => ({
      ...task,
      blocked: this.isBlocked(task, taskMap),
    }));

    const normalized = normalizeQuery(query);
    const searched = normalized.search
      ? computed.filter((task) => this.matchesSearch(task, normalized.search))
      : computed;

    const sorted = sortBy(
      searched,
      (task) => {
        switch (normalized.sortBy) {
          case 'title':
            return task.title.toLowerCase();
          case 'dueDate':
            return task.dueDate;
          case 'updatedAt':
            return task.updatedAt;
          case 'status':
            return task.status;
          case 'createdAt':
          default:
            return task.createdAt;
        }
      },
      normalized.sortDirection,
    );

    return sorted.map((task) => new Task(task));
  }

  public async update(id: string, input: UpdateTaskInput): Promise<Task> {
    validateUpdateTaskInput(input);
    const existing = await this.repository.getById(id);
    if (!existing) {
      throw new NotFoundError(`Task ${id} was not found.`);
    }

    const dependencies = input.dependencies ? [...new Set(input.dependencies)] : existing.dependencies;
    await this.ensureDependenciesValid(id, dependencies);

    const updated: TaskRecord = {
      ...existing,
      title: input.title?.trim() ?? existing.title,
      description: input.description?.trim() ?? existing.description,
      status: input.status ?? existing.status,
      priorityId: input.priorityId === undefined ? existing.priorityId : input.priorityId,
      categoryId: input.categoryId === undefined ? existing.categoryId : input.categoryId,
      dueDate: input.dueDate === undefined ? existing.dueDate : input.dueDate,
      tags: input.tags ? normalizeTags(input.tags) : existing.tags,
      dependencies,
      recurrence: input.recurrence === undefined ? existing.recurrence : input.recurrence,
      updatedAt: nowIso(),
    };

    const persisted = await this.repository.update(updated);
    return new Task(await this.computeBlockedForTask(persisted));
  }

  public async delete(id: string): Promise<void> {
    await this.repository.delete(id);
  }

  public async completeTask(id: string): Promise<{ completed: Task; nextOccurrence: Task | null }> {
    const current = await this.getById(id);
    const completed = await this.update(id, { status: 'completed' });

    if (!current.recurrence || !current.dueDate) {
      return { completed, nextOccurrence: null };
    }

    const nextDueDate = addRecurrence(current.dueDate, current.recurrence);
    const nextOccurrence = await this.create({
      title: current.title,
      description: current.description,
      categoryId: current.categoryId,
      priorityId: current.priorityId,
      dueDate: nextDueDate,
      tags: current.tags,
      dependencies: current.dependencies,
      recurrence: current.recurrence,
    });

    return { completed, nextOccurrence };
  }

  public async getStatistics(): Promise<TaskStatistics> {
    const tasks = await this.list();
    const records = tasks.map((task) => task.toRecord());

    const byStatusGroups = groupBy(records, (task) => task.status);
    const byPriorityGroups = groupBy(records, (task) => task.priorityId ?? 'unassigned');
    const byCategoryGroups = groupBy(records, (task) => task.categoryId ?? 'unassigned');

    return {
      total: records.length,
      byStatus: {
        todo: byStatusGroups.todo?.length ?? 0,
        in_progress: byStatusGroups.in_progress?.length ?? 0,
        completed: byStatusGroups.completed?.length ?? 0,
      },
      byPriority: Object.fromEntries(Object.entries(byPriorityGroups).map(([key, value]) => [key, value.length])),
      byCategory: Object.fromEntries(Object.entries(byCategoryGroups).map(([key, value]) => [key, value.length])),
    };
  }

  private async computeBlockedForTask(task: TaskRecord): Promise<TaskRecord> {
    const all = await this.repository.list();
    const taskMap = new Map(all.map((entry) => [entry.id, entry]));
    return {
      ...task,
      blocked: this.isBlocked(task, taskMap),
    };
  }

  private isBlocked(task: TaskRecord, taskMap: Map<string, TaskRecord>): boolean {
    return task.dependencies.some((dependencyId) => {
      const dependency = taskMap.get(dependencyId);
      return !dependency || dependency.status !== 'completed';
    });
  }

  private matchesSearch(task: TaskRecord, search: string): boolean {
    if (!search) {
      return true;
    }

    const haystack = `${task.title} ${task.description} ${task.tags.join(' ')}`.toLowerCase();
    return haystack.includes(search);
  }

  private async ensureDependenciesValid(taskId: string, dependencies: string[]): Promise<void> {
    if (dependencies.includes(taskId)) {
      throw new DependencyError('A task cannot depend on itself.');
    }

    const existing = await this.repository.list();
    const graph = new Map(existing.map((task) => [task.id, [...task.dependencies]]));
    graph.set(taskId, dependencies);

    for (const dependencyId of dependencies) {
      if (!graph.has(dependencyId)) {
        throw new ValidationError(`Dependency task ${dependencyId} does not exist.`);
      }
    }

    const visited = new Set<string>();
    const stack = new Set<string>();

    const visit = (node: string): void => {
      if (stack.has(node)) {
        throw new DependencyError('Task dependency graph cannot contain cycles.');
      }

      if (visited.has(node)) {
        return;
      }

      visited.add(node);
      stack.add(node);

      const edges = graph.get(node) ?? [];
      for (const next of edges) {
        visit(next);
      }

      stack.delete(node);
    };

    for (const node of graph.keys()) {
      visit(node);
    }
  }
}

