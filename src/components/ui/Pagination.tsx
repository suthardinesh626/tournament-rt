

interface PaginationProps {
  page: number;
  totalPages: number;
  onPageChange: (page: number) => void;
}

export function Pagination({ page, totalPages, onPageChange }: PaginationProps) {
  if (totalPages <= 1) return null;

  const pages: (number | '...')[] = [];
  if (totalPages <= 7) {
    for (let i = 1; i <= totalPages; i++) pages.push(i);
  } else {
    pages.push(1);
    if (page > 4) pages.push('...');
    for (let i = Math.max(2, page - 1); i <= Math.min(totalPages - 1, page + 1); i++) {
      pages.push(i);
    }
    if (page < totalPages - 3) pages.push('...');
    pages.push(totalPages);
  }

  return (
    <div
      className="flex items-center justify-center gap-1 py-4"
      role="navigation"
      aria-label="Pagination"
    >
      <button
        onClick={() => onPageChange(page - 1)}
        disabled={page <= 1}
        className="px-3 py-1.5 rounded-lg border border-zinc-200 dark:border-[#3f3f46] text-zinc-500 dark:text-[#a1a1aa] hover:text-zinc-900 dark:hover:text-white hover:border-zinc-450 dark:hover:border-zinc-400 disabled:opacity-30 disabled:cursor-not-allowed text-sm transition-all bg-white dark:bg-[#111]"
        aria-label="Previous page"
      >
        ←
      </button>

      {pages.map((p, i) =>
        p === '...' ? (
          <span key={`ellipsis-${i}`} className="px-2 text-zinc-400 dark:text-[#52525b] text-sm">
            …
          </span>
        ) : (
          <button
            key={p}
            onClick={() => onPageChange(p as number)}
            className={`w-8 h-8 rounded-lg text-sm transition-all ${
              p === page
                ? 'bg-indigo-600 text-white border border-indigo-500 shadow-md'
                : 'border border-zinc-200 dark:border-[#3f3f46] text-zinc-500 dark:text-[#a1a1aa] hover:text-zinc-900 dark:hover:text-white hover:border-zinc-400 dark:hover:border-zinc-400 bg-white dark:bg-[#111]'
            }`}
            aria-label={`Page ${p}`}
            aria-current={p === page ? 'page' : undefined}
          >
            {p}
          </button>
        )
      )}

      <button
        onClick={() => onPageChange(page + 1)}
        disabled={page >= totalPages}
        className="px-3 py-1.5 rounded-lg border border-zinc-200 dark:border-[#3f3f46] text-zinc-500 dark:text-[#a1a1aa] hover:text-zinc-900 dark:hover:text-white hover:border-zinc-450 dark:hover:border-zinc-400 disabled:opacity-30 disabled:cursor-not-allowed text-sm transition-all bg-white dark:bg-[#111]"
        aria-label="Next page"
      >
        →
      </button>
    </div>
  );
}
