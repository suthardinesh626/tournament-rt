

export function Spinner({ size = 'md' }: { size?: 'sm' | 'md' | 'lg' }) {
  const sizeClass = { sm: 'w-4 h-4', md: 'w-6 h-6', lg: 'w-10 h-10' }[size];
  return (
    <svg
      className={`animate-spin ${sizeClass} text-indigo-400`}
      fill="none"
      viewBox="0 0 24 24"
      aria-label="Loading"
      role="status"
    >
      <circle
        className="opacity-25"
        cx="12"
        cy="12"
        r="10"
        stroke="currentColor"
        strokeWidth="4"
      />
      <path
        className="opacity-75"
        fill="currentColor"
        d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4z"
      />
    </svg>
  );
}

export function SkeletonRow() {
  return (
    <tr className="border-b border-[#27272a]">
      {[70, 24, 20, 28, 16].map((w, i) => (
        <td key={i} className="px-4 py-3">
          <div
            className={`h-4 bg-[#1a1a1a] rounded animate-pulse`}
            style={{ width: `${w}%` }}
          />
        </td>
      ))}
    </tr>
  );
}
