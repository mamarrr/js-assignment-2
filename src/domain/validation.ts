import { ValidationError } from './errors';
import type { CreateTaskInput, RecurrenceRule, UpdateTaskInput } from './types';
import { isValidDateString } from '../utils/date';

const MAX_TITLE_LENGTH = 120;
const MAX_TAGS = 10;
const MAX_TAG_LENGTH = 24;

export const validateTitle = (title: string): void => {
  const trimmed = title.trim();
  if (!trimmed) {
    throw new ValidationError('Task title is required.');
  }

  if (trimmed.length > MAX_TITLE_LENGTH) {
    throw new ValidationError(`Task title must be ${MAX_TITLE_LENGTH} characters or fewer.`);
  }
};

export const validateDueDate = (dueDate: string | null | undefined): void => {
  if (dueDate === undefined || dueDate === null) {
    return;
  }

  if (!isValidDateString(dueDate)) {
    throw new ValidationError('Due date must be in YYYY-MM-DD format or null.');
  }
};

export const validateTags = (tags: string[] | undefined): void => {
  if (tags === undefined) {
    return;
  }

  if (!Array.isArray(tags)) {
    throw new ValidationError('Tags must be an array.');
  }

  if (tags.length > MAX_TAGS) {
    throw new ValidationError(`Tags must contain at most ${MAX_TAGS} entries.`);
  }

  for (const tag of tags) {
    if (typeof tag !== 'string' || !tag.trim()) {
      throw new ValidationError('Each tag must be a non-empty string.');
    }

    if (tag.trim().length > MAX_TAG_LENGTH) {
      throw new ValidationError(`Each tag must be ${MAX_TAG_LENGTH} characters or fewer.`);
    }
  }
};

export const normalizeTags = (tags: string[] | undefined): string[] => {
  if (!tags) {
    return [];
  }

  const deduped = new Set(tags.map((tag) => tag.trim()).filter((tag) => tag.length > 0));
  return [...deduped];
};

export const validateRecurrence = (recurrence: RecurrenceRule | null | undefined): void => {
  if (recurrence === undefined || recurrence === null) {
    return;
  }

  if (recurrence.interval < 1 || !Number.isInteger(recurrence.interval)) {
    throw new ValidationError('Recurrence interval must be a positive integer.');
  }
};

export const validateCreateTaskInput = (input: CreateTaskInput): void => {
  validateTitle(input.title);
  validateDueDate(input.dueDate);
  validateTags(input.tags);
  validateRecurrence(input.recurrence);
};

export const validateUpdateTaskInput = (input: UpdateTaskInput): void => {
  if (input.title !== undefined) {
    validateTitle(input.title);
  }

  if (input.dueDate !== undefined) {
    validateDueDate(input.dueDate);
  }

  if (input.tags !== undefined) {
    validateTags(input.tags);
  }

  if (input.recurrence !== undefined) {
    validateRecurrence(input.recurrence);
  }
};

export const validateName = (value: string, label: string): void => {
  if (!value.trim()) {
    throw new ValidationError(`${label} name is required.`);
  }
};

export const validatePriorityLevel = (level: number): void => {
  if (!Number.isInteger(level) || level < 1) {
    throw new ValidationError('Priority level must be a positive integer.');
  }
};

