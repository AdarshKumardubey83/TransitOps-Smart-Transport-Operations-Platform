export const PaginationControls = ({ meta, onPageChange }) => {
  if (!meta) return null;

  return (
    <div className="mt-5 flex flex-col gap-3 md:flex-row md:items-center md:justify-between">
      <p className="text-sm text-[rgb(var(--text-soft))]">
        Page {meta.page} of {meta.totalPages || 1} • {meta.total} records
      </p>
      <div className="flex items-center gap-3">
        <button
          type="button"
          className="btn-secondary"
          disabled={meta.page <= 1}
          onClick={() => onPageChange(meta.page - 1)}
        >
          Previous
        </button>
        <button
          type="button"
          className="btn-secondary"
          disabled={meta.page >= meta.totalPages}
          onClick={() => onPageChange(meta.page + 1)}
        >
          Next
        </button>
      </div>
    </div>
  );
};
