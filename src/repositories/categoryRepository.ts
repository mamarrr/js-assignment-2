import { BaseRepository } from './baseRepository';
import { STORE_CATEGORIES } from './indexedDb';
import type { CategoryRecord } from '../domain/types';

export class CategoryRepository extends BaseRepository<CategoryRecord> {
  public constructor() {
    super(STORE_CATEGORIES);
  }
}

