export const groupBy = <T, K extends PropertyKey>(items: T[], keyFn: (item: T) => K): Record<K, T[]> => {
  const grouped = {} as Record<K, T[]>;

  for (const item of items) {
    const key = keyFn(item);
    if (!grouped[key]) {
      grouped[key] = [];
    }
    grouped[key].push(item);
  }

  return grouped;
};

export const sortBy = <T>(
  items: T[],
  selector: (item: T) => string | number | null,
  direction: 'asc' | 'desc' = 'asc',
): T[] => {
  const copy = [...items];
  const multiplier = direction === 'asc' ? 1 : -1;

  copy.sort((a, b) => {
    const first = selector(a);
    const second = selector(b);

    if (first === second) {
      return 0;
    }

    if (first === null) {
      return 1;
    }

    if (second === null) {
      return -1;
    }

    return first > second ? multiplier : -multiplier;
  });

  return copy;
};

