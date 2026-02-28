import { PersistenceError } from '../domain/errors';
import { openDatabase } from './indexedDb';

export interface CrudRepository<T extends { id: string }> {
  create(entity: T): Promise<T>;
  getById(id: string): Promise<T | null>;
  list(): Promise<T[]>;
  update(entity: T): Promise<T>;
  delete(id: string): Promise<void>;
}

export class BaseRepository<T extends { id: string }> implements CrudRepository<T> {
  protected readonly storeName: string;

  public constructor(storeName: string) {
    this.storeName = storeName;
  }

  public async create(entity: T): Promise<T> {
    await this.runWrite((store) => store.add(entity));
    return entity;
  }

  public async getById(id: string): Promise<T | null> {
    return this.runRead((store) => store.get(id));
  }

  public async list(): Promise<T[]> {
    return this.runRead((store) => store.getAll());
  }

  public async update(entity: T): Promise<T> {
    await this.runWrite((store) => store.put(entity));
    return entity;
  }

  public async delete(id: string): Promise<void> {
    await this.runWrite((store) => store.delete(id));
  }

  protected async runRead<R>(operation: (store: IDBObjectStore) => IDBRequest<R>): Promise<R> {
    const db = await openDatabase();

    return new Promise<R>((resolve, reject) => {
      const transaction = db.transaction(this.storeName, 'readonly');
      transaction.onerror = () => {
        reject(new PersistenceError(transaction.error?.message ?? `Read transaction failed for ${this.storeName}.`));
      };

      const store = transaction.objectStore(this.storeName);
      const request = operation(store);

      request.onsuccess = () => resolve(request.result);
      request.onerror = () => reject(new PersistenceError(request.error?.message ?? `Read request failed for ${this.storeName}.`));
    });
  }

  protected async runWrite<R = void>(operation: (store: IDBObjectStore) => IDBRequest<R>): Promise<R | undefined> {
    const db = await openDatabase();

    return new Promise<R | undefined>((resolve, reject) => {
      const transaction = db.transaction(this.storeName, 'readwrite');
      transaction.onerror = () => {
        reject(new PersistenceError(transaction.error?.message ?? `Write transaction failed for ${this.storeName}.`));
      };

      const store = transaction.objectStore(this.storeName);
      const request = operation(store);

      request.onsuccess = () => resolve(request.result);
      request.onerror = () => reject(new PersistenceError(request.error?.message ?? `Write request failed for ${this.storeName}.`));
    });
  }
}

