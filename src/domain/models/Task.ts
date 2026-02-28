import type { RecurrenceRule, TaskRecord, TaskStatus } from '../types';

export class Task {
  public readonly id: string;
  public title: string;
  public description: string;
  public status: TaskStatus;
  public priorityId: string | null;
  public categoryId: string | null;
  public dueDate: string | null;
  public tags: string[];
  public dependencies: string[];
  public recurrence: RecurrenceRule | null;
  public blocked: boolean;
  public readonly createdAt: string;
  public updatedAt: string;

  public constructor(record: TaskRecord) {
    this.id = record.id;
    this.title = record.title;
    this.description = record.description;
    this.status = record.status;
    this.priorityId = record.priorityId;
    this.categoryId = record.categoryId;
    this.dueDate = record.dueDate;
    this.tags = [...record.tags];
    this.dependencies = [...record.dependencies];
    this.recurrence = record.recurrence;
    this.blocked = record.blocked;
    this.createdAt = record.createdAt;
    this.updatedAt = record.updatedAt;
  }

  public toRecord(): TaskRecord {
    return {
      id: this.id,
      title: this.title,
      description: this.description,
      status: this.status,
      priorityId: this.priorityId,
      categoryId: this.categoryId,
      dueDate: this.dueDate,
      tags: [...this.tags],
      dependencies: [...this.dependencies],
      recurrence: this.recurrence,
      blocked: this.blocked,
      createdAt: this.createdAt,
      updatedAt: this.updatedAt,
    };
  }
}

