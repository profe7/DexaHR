import './pagination.css';

type PaginationControlsProps = {
  label: string;
  pageNumber: number;
  hasNext: boolean;
  isLoading: boolean;
  onPrevious: () => void;
  onNext: () => void;
};

export function PaginationControls({
  label,
  pageNumber,
  hasNext,
  isLoading,
  onPrevious,
  onNext,
}: PaginationControlsProps) {
  if (pageNumber === 1 && !hasNext) return null;

  return (
    <nav className="pagination" aria-label={label}>
      <button
        className="secondary-button"
        type="button"
        disabled={pageNumber === 1 || isLoading}
        onClick={onPrevious}
      >
        Previous
      </button>
      <span aria-live="polite">Page {pageNumber}</span>
      <button
        className="secondary-button"
        type="button"
        disabled={!hasNext || isLoading}
        onClick={onNext}
      >
        Next
      </button>
    </nav>
  );
}
