import { useEffect, useState } from 'react';
import type { Page } from '../api/pagination';

type LoadPage<T> = (
  accessToken: string,
  after: string | null,
  signal: AbortSignal,
) => Promise<Page<T>>;

export function useCursorPage<T>(
  loadPage: LoadPage<T>,
  accessToken: string,
  fallbackMessage: string,
) {
  const [page, setPage] = useState<Page<T> | null>(null);
  const [cursors, setCursors] = useState<string[]>([]);
  const [errorMessage, setErrorMessage] = useState('');
  const [refreshCount, setRefreshCount] = useState(0);
  const after = cursors.at(-1) ?? null;

  useEffect(() => {
    const controller = new AbortController();

    loadPage(accessToken, after, controller.signal)
      .then((result) => {
        if (!controller.signal.aborted) setPage(result);
      })
      .catch((error: unknown) => {
        if (!controller.signal.aborted) {
          setErrorMessage(
            error instanceof Error ? error.message : fallbackMessage,
          );
        }
      });

    return () => controller.abort();
  }, [accessToken, after, fallbackMessage, loadPage, refreshCount]);

  function reload() {
    setPage(null);
    setErrorMessage('');
    setRefreshCount((count) => count + 1);
  }

  function changePage(nextCursors: string[]) {
    setPage(null);
    setErrorMessage('');
    setCursors(nextCursors);
  }

  return {
    items: page?.items ?? null,
    errorMessage,
    isLoading: page === null && !errorMessage,
    pageNumber: cursors.length + 1,
    hasNext: Boolean(page?.nextCursor),
    reload,
    nextPage() {
      if (page?.nextCursor) changePage([...cursors, page.nextCursor]);
    },
    previousPage() {
      if (cursors.length > 0) changePage(cursors.slice(0, -1));
    },
  };
}
