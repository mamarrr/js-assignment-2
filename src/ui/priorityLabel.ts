import type { Priority } from '../domain/models/Priority';

export const PRIORITY_FALLBACK_LABEL = 'No priority';

type PriorityLookup = ReadonlyMap<string, Pick<Priority, 'name'>>;

export interface PriorityLabelResolution {
  label: string;
  isFallback: boolean;
}

export const resolvePriorityLabel = (
  priorityId: string | null,
  prioritiesById: PriorityLookup,
): PriorityLabelResolution => {
  if (!priorityId) {
    return {
      label: PRIORITY_FALLBACK_LABEL,
      isFallback: true,
    };
  }

  const priority = prioritiesById.get(priorityId);
  if (!priority) {
    return {
      label: PRIORITY_FALLBACK_LABEL,
      isFallback: true,
    };
  }

  return {
    label: priority.name,
    isFallback: false,
  };
};

export const runPriorityLabelChecks = (): void => {
  const prioritiesById = new Map<string, Pick<Priority, 'name'>>([
    ['p-high', { name: 'High' }],
    ['p-low', { name: 'Low' }],
  ]);

  const assigned = resolvePriorityLabel('p-high', prioritiesById);
  if (assigned.label !== 'High' || assigned.isFallback) {
    throw new Error('Priority label resolution check failed for assigned priority.');
  }

  const missing = resolvePriorityLabel('p-missing', prioritiesById);
  if (missing.label !== PRIORITY_FALLBACK_LABEL || !missing.isFallback) {
    throw new Error('Priority label resolution check failed for missing priority reference.');
  }

  const empty = resolvePriorityLabel(null, prioritiesById);
  if (empty.label !== PRIORITY_FALLBACK_LABEL || !empty.isFallback) {
    throw new Error('Priority label resolution check failed for null priority reference.');
  }
};

