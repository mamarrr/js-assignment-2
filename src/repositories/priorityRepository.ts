import { BaseRepository } from './baseRepository';
import { STORE_PRIORITIES } from './indexedDb';
import type { PriorityRecord } from '../domain/types';

export class PriorityRepository extends BaseRepository<PriorityRecord> {
  public constructor() {
    super(STORE_PRIORITIES);
  }
}

