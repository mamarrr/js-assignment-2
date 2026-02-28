import type { CategoryRecord } from '../types';

export class Category {
  public readonly id: string;
  public name: string;
  public readonly createdAt: string;
  public updatedAt: string;

  public constructor(record: CategoryRecord) {
    this.id = record.id;
    this.name = record.name;
    this.createdAt = record.createdAt;
    this.updatedAt = record.updatedAt;
  }

  public toRecord(): CategoryRecord {
    return {
      id: this.id,
      name: this.name,
      createdAt: this.createdAt,
      updatedAt: this.updatedAt,
    };
  }
}

