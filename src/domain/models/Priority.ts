import type { PriorityRecord } from '../types';

export class Priority {
  public readonly id: string;
  public name: string;
  public level: number;
  public readonly createdAt: string;
  public updatedAt: string;

  public constructor(record: PriorityRecord) {
    this.id = record.id;
    this.name = record.name;
    this.level = record.level;
    this.createdAt = record.createdAt;
    this.updatedAt = record.updatedAt;
  }

  public toRecord(): PriorityRecord {
    return {
      id: this.id,
      name: this.name,
      level: this.level,
      createdAt: this.createdAt,
      updatedAt: this.updatedAt,
    };
  }
}

