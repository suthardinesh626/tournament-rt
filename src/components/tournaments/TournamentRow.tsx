import { memo } from 'react';
import { useNavigate } from 'react-router-dom';
import type { Tournament } from '../../mocks/types';
import StatusBadge from './StatusBadge';
import { formatRelativeTime, formatAbsoluteTime } from '../../utils/formatters';
import { useJoinTournament } from '../../hooks/useJoinTournament';

interface TournamentRowProps {
  tournament: Tournament;
}

/**
 * Memoized to prevent re-renders when sibling rows or parent filter state updates.
 * Only re-renders when the tournament data itself changes.
 */
const TournamentRow = memo(function TournamentRow({
  tournament,
}: TournamentRowProps) {
  const navigate = useNavigate();
  const { mutate: joinTournament, isPending: isJoining } = useJoinTournament(tournament.id);

  const handleRowClick = () => navigate(`/tournaments/${tournament.id}`);

  const playerFill = tournament.maxPlayers > 0
    ? (tournament.joinedPlayers / tournament.maxPlayers) * 100
    : 0;

  const isFull = tournament.joinedPlayers >= tournament.maxPlayers;
  const hasJoined = tournament.leaderboard.some((p) => p.playerId === 'user-me');

  return (
    <tr
      className="border-b border-zinc-200 dark:border-[#27272a] hover:bg-zinc-50 dark:hover:bg-[#1a1a1a] transition-colors cursor-pointer group"
      onClick={handleRowClick}
      role="row"
    >
      <td className="px-4 py-3">
        <div className="flex flex-col gap-0.5">
          <span className="text-zinc-900 dark:text-white text-sm font-medium group-hover:text-indigo-600 dark:group-hover:text-indigo-400 transition-colors">
            {tournament.name}
          </span>
          <span className="text-zinc-500 dark:text-[#52525b] text-xs truncate max-w-[280px]">
            {tournament.description}
          </span>
        </div>
      </td>
      <td className="px-4 py-3">
        <StatusBadge status={tournament.status} />
      </td>
      <td className="px-4 py-3">
        <div className="flex flex-col gap-1">
          <span className="text-zinc-600 dark:text-[#a1a1aa] text-sm font-medium">
            {tournament.joinedPlayers}
            <span className="text-zinc-400 dark:text-[#52525b]">/{tournament.maxPlayers}</span>
          </span>
          <div className="w-16 h-1 bg-zinc-200 dark:bg-[#27272a] rounded-full overflow-hidden">
            <div
              className={`h-full rounded-full transition-all ${
                isFull ? 'bg-red-500' : 'bg-indigo-500'
              }`}
              style={{ width: `${Math.min(playerFill, 100)}%` }}
            />
          </div>
        </div>
      </td>
      <td className="px-4 py-3">
        <span
          className="text-zinc-600 dark:text-[#a1a1aa] text-sm cursor-default"
          title={formatAbsoluteTime(tournament.startTime)}
        >
          {formatRelativeTime(tournament.startTime)}
        </span>
      </td>
      <td className="px-4 py-3">
        <div className="flex items-center gap-2" onClick={(e) => e.stopPropagation()}>
          {tournament.status === 'UPCOMING' ? (
            <button
              id={`join-btn-${tournament.id}`}
              onClick={() => joinTournament()}
              disabled={hasJoined || isFull || isJoining}
              className={`border rounded-lg px-3 py-1.5 text-sm font-medium transition-all ${
                hasJoined
                  ? 'bg-zinc-100 dark:bg-zinc-800 border-zinc-200 dark:border-[#27272a] text-zinc-400 dark:text-[#52525b] cursor-default'
                  : isFull
                  ? 'bg-zinc-100 dark:bg-zinc-800 border-zinc-200 dark:border-[#3f3f46] text-zinc-400 dark:text-[#52525b] cursor-default'
                  : 'bg-indigo-600 border-indigo-500 hover:bg-indigo-500 text-white disabled:opacity-50'
              }`}
              aria-label={`Join ${tournament.name}`}
            >
              {isJoining ? 'Joining...' : hasJoined ? 'Joined' : isFull ? 'Full' : 'Join'}
            </button>
          ) : (
            <button
              disabled
              className="bg-zinc-100 dark:bg-zinc-800 border border-zinc-200 dark:border-[#27272a] text-zinc-400 dark:text-[#52525b] text-sm font-medium rounded-lg px-3 py-1.5 cursor-default"
              aria-label={`Join disabled for ${tournament.name}`}
            >
              {tournament.status === 'COMPLETED' ? 'Completed' : 'Live'}
            </button>
          )}
          <button
            onClick={() => navigate(`/tournaments/${tournament.id}`)}
            className="bg-transparent border border-zinc-200 dark:border-[#3f3f46] hover:border-zinc-400 dark:hover:border-zinc-400 text-zinc-500 dark:text-[#a1a1aa] hover:text-zinc-900 dark:hover:text-white text-sm rounded-lg px-3 py-1.5 transition-all"
            aria-label={`View ${tournament.name}`}
          >
            View
          </button>
        </div>
      </td>
    </tr>
  );
});

export default TournamentRow;
