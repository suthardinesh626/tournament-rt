import React, { memo, useRef, useEffect, useState } from 'react';
import type { LeaderboardEntry } from '../../mocks/types';
import { formatScore } from '../../utils/formatters';

interface AvatarCircleProps {
  avatar: string;
  playerName: string;
}

/**
 * Memoized avatar circle to avoid re-render on every score update.
 * Only re-renders if the avatar text changes (unlikely).
 */
export const AvatarCircle = memo(function AvatarCircle({
  avatar,
  playerName,
}: AvatarCircleProps) {
  return (
    <div
      className="w-7 h-7 rounded-full bg-indigo-50 dark:bg-indigo-600/20 border border-indigo-200 dark:border-indigo-600/40 flex items-center justify-center flex-shrink-0"
      aria-label={playerName}
    >
      <span className="text-indigo-650 dark:text-indigo-400 text-[11px] font-semibold font-mono">
        {avatar}
      </span>
    </div>
  );
});

interface LeaderboardRowProps {
  entry: LeaderboardEntry;
  style?: React.CSSProperties;
}

const rankBorderColors: Record<number, string> = {
  1: 'border-l-2 border-l-amber-500',
  2: 'border-l-2 border-l-zinc-400',
  3: 'border-l-2 border-l-orange-650',
};

const rankTextColors: Record<number, string> = {
  1: 'text-amber-600 dark:text-amber-400',
  2: 'text-zinc-500 dark:text-zinc-350',
  3: 'text-orange-600 dark:text-orange-500',
};

/**
 * Memoized to prevent re-rendering all rows when only one score changes.
 * Score flash animation is triggered via ref comparison with previous score.
 */
const LeaderboardRow = memo(function LeaderboardRow({
  entry,
  style,
}: LeaderboardRowProps) {
  const prevScoreRef = useRef(entry.score);
  const [isFlashing, setIsFlashing] = useState(false);

  useEffect(() => {
    if (prevScoreRef.current !== entry.score) {
      setIsFlashing(true);
      const timer = setTimeout(() => setIsFlashing(false), 600);
      prevScoreRef.current = entry.score;
      return () => clearTimeout(timer);
    }
  }, [entry.score]);

  const borderClass = rankBorderColors[entry.rank] ?? '';
  const rankClass = rankTextColors[entry.rank] ?? 'text-zinc-400 dark:text-[#52525b]';

  return (
    <div
      className={`flex items-center px-4 py-2.5 border-b border-zinc-200 dark:border-[#27272a] hover:bg-zinc-50 dark:hover:bg-[#1a1a1a] transition-colors ${borderClass}`}
      style={style}
      role="row"
      aria-label={`Rank ${entry.rank}: ${entry.playerName}`}
    >
      {/* Rank */}
      <div className="w-10 flex-shrink-0">
        <span className={`text-sm font-mono font-semibold ${rankClass}`}>
          {entry.rank <= 3
            ? ['🥇', '🥈', '🥉'][entry.rank - 1]
            : `#${entry.rank}`}
        </span>
      </div>

      {/* Player */}
      <div className="flex items-center gap-2 flex-1 min-w-0">
        <AvatarCircle avatar={entry.avatar} playerName={entry.playerName} />
        <span className="text-zinc-900 dark:text-white text-sm truncate">{entry.playerName}</span>
      </div>

      {/* Score */}
      <div className="w-28 text-right">
        <span
          className={`text-sm font-mono font-semibold transition-colors ${
            isFlashing ? 'animate-score-flash rounded px-1' : ''
          } text-zinc-900 dark:text-white`}
        >
          {formatScore(entry.score)}
        </span>
      </div>

      {/* Games */}
      <div className="w-20 text-right">
        <span className="text-zinc-500 dark:text-[#a1a1aa] text-sm font-mono">
          {entry.gamesPlayed}
        </span>
      </div>
    </div>
  );
});

export default LeaderboardRow;
