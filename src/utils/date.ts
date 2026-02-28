import type { RecurrenceRule } from '../domain/types';

const DATE_PATTERN = /^\d{4}-\d{2}-\d{2}$/;

export const isValidDateString = (value: string): boolean => {
  if (!DATE_PATTERN.test(value)) {
    return false;
  }

  const date = new Date(`${value}T00:00:00.000Z`);
  return !Number.isNaN(date.getTime()) && date.toISOString().startsWith(value);
};

export const safeParseDate = (value: string | null): Date | null => {
  if (value === null || !isValidDateString(value)) {
    return null;
  }

  return new Date(`${value}T00:00:00.000Z`);
};

export const formatDate = (date: Date): string => date.toISOString().slice(0, 10);

export const nowIso = (): string => new Date().toISOString();

export const addRecurrence = (current: string, recurrence: RecurrenceRule): string => {
  const base = safeParseDate(current) ?? new Date();

  switch (recurrence.frequency) {
    case 'daily':
      base.setUTCDate(base.getUTCDate() + recurrence.interval);
      break;
    case 'weekly':
      base.setUTCDate(base.getUTCDate() + recurrence.interval * 7);
      break;
    case 'monthly':
      base.setUTCMonth(base.getUTCMonth() + recurrence.interval);
      break;
  }

  return formatDate(base);
};

