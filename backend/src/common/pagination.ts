import { AppError } from './errors/app-error';

export function readPageLimit(value: unknown = '10'): number {
  if (
    typeof value !== 'string' ||
    !/^[1-9][0-9]*$/.test(value) ||
    Number(value) > 100
  ) {
    throw new AppError('INVALID_PAGE_LIMIT');
  }
  return Number(value);
}

export function readCursorId(value: unknown): number {
  if (typeof value !== 'string' || !/^[1-9][0-9]*$/.test(value)) {
    throw new AppError('INVALID_PAGE_CURSOR');
  }
  const id = Number(value);
  if (!Number.isSafeInteger(id)) {
    throw new AppError('INVALID_PAGE_CURSOR');
  }
  return id;
}

export function makePage<T>(
  rows: T[],
  limit: number,
  cursorFor: (row: T) => string,
) {
  const items = rows.slice(0, limit);
  const nextCursor = rows.length > limit ? cursorFor(rows[limit - 1]) : null;
  return { items, nextCursor };
}
