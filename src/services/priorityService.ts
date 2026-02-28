import { Priority } from '../domain/models/Priority';
import { NotFoundError, ReferentialIntegrityError } from '../domain/errors';
import { validateName, validatePriorityLevel } from '../domain/validation';
import type { PriorityRecord } from '../domain/types';
import { PriorityRepository } from '../repositories/priorityRepository';
import { TaskRepository } from '../repositories/taskRepository';
import { nowIso } from '../utils/date';

const createId = (): string => crypto.randomUUID();

export class PriorityService {
  private readonly priorityRepository: PriorityRepository;
  private readonly taskRepository: TaskRepository;

  public constructor(priorityRepository: PriorityRepository, taskRepository: TaskRepository) {
    this.priorityRepository = priorityRepository;
    this.taskRepository = taskRepository;
  }

  public async create(name: string, level: number): Promise<Priority> {
    validateName(name, 'Priority');
    validatePriorityLevel(level);

    const timestamp = nowIso();
    const record: PriorityRecord = {
      id: createId(),
      name: name.trim(),
      level,
      createdAt: timestamp,
      updatedAt: timestamp,
    };

    const created = await this.priorityRepository.create(record);
    return new Priority(created);
  }

  public async list(): Promise<Priority[]> {
    const rows = await this.priorityRepository.list();
    return rows.map((row) => new Priority(row));
  }

  public async update(id: string, name: string, level: number): Promise<Priority> {
    validateName(name, 'Priority');
    validatePriorityLevel(level);
    const existing = await this.priorityRepository.getById(id);

    if (!existing) {
      throw new NotFoundError(`Priority ${id} not found.`);
    }

    const updated = await this.priorityRepository.update({
      ...existing,
      name: name.trim(),
      level,
      updatedAt: nowIso(),
    });

    return new Priority(updated);
  }

  public async delete(id: string): Promise<void> {
    const tasks = await this.taskRepository.list();
    const referenced = tasks.some((task) => task.priorityId === id);
    if (referenced) {
      throw new ReferentialIntegrityError('Cannot delete priority that is referenced by existing tasks.');
    }

    await this.priorityRepository.delete(id);
  }
}

