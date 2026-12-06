export type Page<T> = {
  items: T[];
  nextCursor: string | null;
};

export function pageUrl(path: string, after: string | null): string {
  if (after === null) return path;
  return `${path}?${new URLSearchParams({ after })}`;
}
