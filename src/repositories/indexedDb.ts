import { PersistenceError } from '../domain/errors';

export const DATABASE_NAME = 'task-manager-db';
export const DATABASE_VERSION = 1;

export const STORE_TASKS = 'tasks';
export const STORE_CATEGORIES = 'categories';
export const STORE_PRIORITIES = 'priorities';

let dbPromise: Promise<IDBDatabase> | null = null;

export const openDatabase = (): Promise<IDBDatabase> => {
  if (dbPromise) {
    return dbPromise;
  }

  dbPromise = new Promise((resolve, reject) => {
    const request = indexedDB.open(DATABASE_NAME, DATABASE_VERSION);

    request.onupgradeneeded = () => {
      const database = request.result;

      if (!database.objectStoreNames.contains(STORE_TASKS)) {
        const tasksStore = database.createObjectStore(STORE_TASKS, { keyPath: 'id' });
        tasksStore.createIndex('status', 'status', { unique: false });
        tasksStore.createIndex('priorityId', 'priorityId', { unique: false });
        tasksStore.createIndex('categoryId', 'categoryId', { unique: false });
        tasksStore.createIndex('dueDate', 'dueDate', { unique: false });
      }

      if (!database.objectStoreNames.contains(STORE_CATEGORIES)) {
        database.createObjectStore(STORE_CATEGORIES, { keyPath: 'id' });
      }

      if (!database.objectStoreNames.contains(STORE_PRIORITIES)) {
        database.createObjectStore(STORE_PRIORITIES, { keyPath: 'id' });
      }
    };

    request.onsuccess = () => resolve(request.result);
    request.onerror = () => reject(new PersistenceError(request.error?.message ?? 'Failed to open IndexedDB.'));
    request.onblocked = () => reject(new PersistenceError('IndexedDB open request was blocked.'));
  });

  return dbPromise;
};

