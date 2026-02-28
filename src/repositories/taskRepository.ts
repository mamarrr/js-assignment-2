import { BaseRepository } from './baseRepository';
import { STORE_TASKS } from './indexedDb';
import type { TaskQuery, TaskRecord } from '../domain/types';

export class TaskRepository extends BaseRepository<TaskRecord> {
  public constructor() {
    super(STORE_TASKS);
  }

  public async query(query: TaskQuery): Promise<TaskRecord[]> {
    const all = await this.list();

    return all.filter((task) => {
      if (query.status && task.status !== query.status) {
        return false;
      }

      if (query.categoryId && task.categoryId !== query.categoryId) {
        return false;
      }

      if (query.priorityId && task.priorityId !== query.priorityId) {
        return false;
      }

      if (query.tag && !task.tags.includes(query.tag)) {
        return false;
      }

      return true;
    });
  }
}

