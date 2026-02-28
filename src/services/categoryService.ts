import { Category } from '../domain/models/Category';
import { NotFoundError, ReferentialIntegrityError } from '../domain/errors';
import { validateName } from '../domain/validation';
import type { CategoryRecord } from '../domain/types';
import { CategoryRepository } from '../repositories/categoryRepository';
import { TaskRepository } from '../repositories/taskRepository';
import { nowIso } from '../utils/date';

const createId = (): string => crypto.randomUUID();

export class CategoryService {
  private readonly categoryRepository: CategoryRepository;
  private readonly taskRepository: TaskRepository;

  public constructor(categoryRepository: CategoryRepository, taskRepository: TaskRepository) {
    this.categoryRepository = categoryRepository;
    this.taskRepository = taskRepository;
  }

  public async create(name: string): Promise<Category> {
    validateName(name, 'Category');

    const timestamp = nowIso();
    const record: CategoryRecord = {
      id: createId(),
      name: name.trim(),
      createdAt: timestamp,
      updatedAt: timestamp,
    };

    const created = await this.categoryRepository.create(record);
    return new Category(created);
  }

  public async list(): Promise<Category[]> {
    const rows = await this.categoryRepository.list();
    return rows.map((row) => new Category(row));
  }

  public async update(id: string, name: string): Promise<Category> {
    validateName(name, 'Category');
    const existing = await this.categoryRepository.getById(id);

    if (!existing) {
      throw new NotFoundError(`Category ${id} not found.`);
    }

    const updated = await this.categoryRepository.update({
      ...existing,
      name: name.trim(),
      updatedAt: nowIso(),
    });

    return new Category(updated);
  }

  public async delete(id: string): Promise<void> {
    const tasks = await this.taskRepository.list();
    const referenced = tasks.some((task) => task.categoryId === id);
    if (referenced) {
      throw new ReferentialIntegrityError('Cannot delete category that is referenced by existing tasks.');
    }

    await this.categoryRepository.delete(id);
  }
}

