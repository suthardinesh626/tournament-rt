import { memo } from 'react';
import type { TournamentStatus } from '../../mocks/types';

interface StatusBadgeProps {
  status: TournamentStatus;
}

/**
 * Memoized to avoid re-rendering when parent updates unrelated state.
 * Status badges use monospace uppercase text with color-coded borders.
 */
const StatusBadge = memo(function StatusBadge({ status }: StatusBadgeProps) {
  const baseClasses =
    'inline-flex items-center gap-1.5 px-2 py-0.5 rounded-md text-[10px] font-mono font-medium uppercase tracking-wide border';

  if (status === 'LIVE') {
    return (
      <span
        className={`${baseClasses} bg-green-950/60 text-green-400 border-green-900`}
        aria-label="Live tournament"
      >
        <span
          className="w-1.5 h-1.5 rounded-full bg-green-400 animate-pulse-dot"
          aria-hidden="true"
        />
        LIVE
      </span>
    );
  }

  if (status === 'UPCOMING') {
    return (
      <span
        className={`${baseClasses} bg-blue-950/60 text-blue-400 border-blue-900`}
        aria-label="Upcoming tournament"
      >
        UPCOMING
      </span>
    );
  }

  return (
    <span
      className={`${baseClasses} bg-zinc-800 text-zinc-400 border-zinc-700`}
      aria-label="Completed tournament"
    >
      COMPLETED
    </span>
  );
});

export default StatusBadge;
