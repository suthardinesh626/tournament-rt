import { useEffect, useMemo, useRef } from 'react';
import { useParams, useNavigate, Link } from 'react-router-dom';
import { useVirtualizer } from '@tanstack/react-virtual';
import { useTournamentDetail } from '../hooks/useTournamentDetail';
import { useJoinTournament } from '../hooks/useJoinTournament';
import { useRealtime } from '../hooks/useRealtime';
import { useLeaderboardStore } from '../store/leaderboardStore';
import LeaderboardRow from '../components/tournaments/LeaderboardRow';
import StatusBadge from '../components/tournaments/StatusBadge';
import { Spinner } from '../components/ui/Spinner';
import { formatRelativeTime, formatAbsoluteTime, formatScore } from '../utils/formatters';
import type { LeaderboardEntry } from '../mocks/types';

const VIRTUAL_THRESHOLD = 100;

function StatChip({
  label,
  value,
}: {
  label: string;
  value: string | number;
}) {
  return (
    <div className="bg-white dark:bg-[#1a1a1a] border border-zinc-200 dark:border-[#27272a] rounded-lg px-4 py-3 flex flex-col gap-1 shadow-sm dark:shadow-none transition-colors">
      <span className="text-zinc-400 dark:text-[#52525b] text-xs uppercase tracking-wider">{label}</span>
      <span className="text-zinc-900 dark:text-white text-lg font-semibold">{value}</span>
    </div>
  );
}

function VirtualLeaderboard({ entries }: { entries: LeaderboardEntry[] }) {
  const parentRef = useRef<HTMLDivElement>(null);

  const virtualizer = useVirtualizer({
    count: entries.length,
    getScrollElement: () => parentRef.current,
    estimateSize: () => 48,
    overscan: 10,
  });

  return (
    <div
      ref={parentRef}
      className="overflow-auto"
      style={{ height: '480px' }}
      role="list"
      aria-label="Leaderboard (virtualized)"
    >
      <div style={{ height: `${virtualizer.getTotalSize()}px`, position: 'relative' }}>
        {virtualizer.getVirtualItems().map((item) => {
          const entry = entries[item.index];
          return (
            <LeaderboardRow
              key={entry.playerId}
              entry={entry}
              style={{
                position: 'absolute',
                top: 0,
                left: 0,
                right: 0,
                transform: `translateY(${item.start}px)`,
              }}
            />
          );
        })}
      </div>
    </div>
  );
}

function StandardLeaderboard({ entries }: { entries: LeaderboardEntry[] }) {
  return (
    <div role="list" aria-label="Leaderboard">
      {entries.map((entry) => (
        <LeaderboardRow key={entry.playerId} entry={entry} />
      ))}
    </div>
  );
}

export default function TournamentDetailPage() {
  const { id } = useParams<{ id: string }>();
  const navigate = useNavigate();

  const { data: tournament, isLoading, isError, error } = useTournamentDetail(id);
  const { leaderboards, setLeaderboard } = useLeaderboardStore();
  const { mutate: joinTournament, isPending: isJoining } = useJoinTournament(id);

  // Initialize leaderboard store from TanStack Query data on first load
  useEffect(() => {
    if (tournament && id && !leaderboards[id]) {
      setLeaderboard(id, tournament.leaderboard);
    }
  }, [tournament, id, leaderboards, setLeaderboard]);

  // Subscribe to real-time events
  useRealtime(id ?? null);

  // Get leaderboard from store (updated in real-time) or fall back to API data
  const liveLeaderboard = useMemo<LeaderboardEntry[]>(() => {
    if (!id) return [];
    const storeData = leaderboards[id];
    if (storeData && storeData.length > 0) return storeData;
    return tournament?.leaderboard ?? [];
  }, [id, leaderboards, tournament]);

  const hasJoined = useMemo(() => {
    return liveLeaderboard.some((p) => p.playerId === 'user-me');
  }, [liveLeaderboard]);

  // Sort leaderboard by score descending
  const sortedLeaderboard = useMemo(
    () => [...liveLeaderboard].sort((a, b) => b.score - a.score),
    [liveLeaderboard]
  );

  const useVirtual = sortedLeaderboard.length > VIRTUAL_THRESHOLD;

  const isLive = tournament?.status === 'LIVE';
  const isUpcoming = tournament?.status === 'UPCOMING';
  const isFull = tournament
    ? tournament.joinedPlayers >= tournament.maxPlayers
    : false;

  const topPlayer = sortedLeaderboard[0];
  const totalScore = useMemo(
    () => sortedLeaderboard.reduce((sum, e) => sum + e.score, 0),
    [sortedLeaderboard]
  );

  if (isLoading) {
    return (
      <div className="flex items-center justify-center py-32">
        <Spinner size="lg" />
      </div>
    );
  }

  if (isError || !tournament) {
    return (
      <div className="flex flex-col items-center justify-center py-32 gap-4">
        <p className="text-red-400 text-sm">
          {error instanceof Error ? error.message : 'Tournament not found'}
        </p>
        <Link
          to="/tournaments"
          className="bg-transparent border border-zinc-200 dark:border-[#3f3f46] hover:border-zinc-400 dark:hover:border-zinc-400 text-zinc-500 dark:text-[#a1a1aa] hover:text-zinc-900 dark:hover:text-white text-sm rounded-lg px-4 py-2 transition-all"
        >
          ← Back to Tournaments
        </Link>
      </div>
    );
  }

  return (
    <div className="space-y-6">
      {/* Back button */}
      <button
        id="back-btn"
        onClick={() => navigate('/tournaments')}
        className="flex items-center gap-1.5 text-zinc-500 dark:text-[#52525b] hover:text-zinc-950 dark:hover:text-white text-sm font-medium transition-colors"
        aria-label="Back to tournaments list"
      >
        <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
          <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M15 19l-7-7 7-7" />
        </svg>
        Tournaments
      </button>

      {/* Info card */}
      <div className="bg-white dark:bg-[#111111] border border-zinc-200 dark:border-[#27272a] rounded-xl p-6 shadow-sm dark:shadow-none transition-colors">
        <div className="flex items-start justify-between gap-4 flex-wrap">
          <div className="flex-1 min-w-0">
            <div className="flex items-center gap-3 mb-2 flex-wrap">
              <h1 className="text-zinc-900 dark:text-white text-xl font-semibold tracking-tight">
                {tournament.name}
              </h1>
              <StatusBadge status={tournament.status} />
            </div>
            <p className="text-zinc-500 dark:text-[#52525b] text-sm mb-4">{tournament.description}</p>

            {/* Stat chips */}
            <div className="grid grid-cols-3 gap-3">
              <StatChip
                label="Players"
                value={`${tournament.joinedPlayers}/${tournament.maxPlayers}`}
              />
              <StatChip
                label="Start Time"
                value={formatRelativeTime(tournament.startTime)}
              />
              <StatChip
                label={isLive ? 'Total Points' : 'Leaderboard Size'}
                value={isLive ? formatScore(totalScore) : sortedLeaderboard.length}
              />
            </div>

            <p className="text-zinc-400 dark:text-[#52525b] text-xs mt-3" title={formatAbsoluteTime(tournament.startTime)}>
              Started: {formatAbsoluteTime(tournament.startTime)}
            </p>
          </div>

          {/* Join button */}
          {isUpcoming && !isFull && (
            <button
              id="join-tournament-btn"
              onClick={() => joinTournament()}
              disabled={hasJoined || isJoining}
              className={`rounded-lg text-sm font-medium px-5 py-2.5 transition-colors flex-shrink-0 flex items-center gap-2 ${
                hasJoined
                  ? 'bg-zinc-100 dark:bg-zinc-800 text-zinc-400 dark:text-[#52525b] border border-zinc-200 dark:border-[#27272a] cursor-default'
                  : 'bg-indigo-600 hover:bg-indigo-500 text-white disabled:opacity-50'
              }`}
            >
              {isJoining ? (
                <>
                  <Spinner size="sm" />
                  Joining...
                </>
              ) : hasJoined ? (
                'Already Joined'
              ) : (
                'Join Tournament'
              )}
            </button>
          )}
          {isUpcoming && isFull && (
            <span className="text-zinc-500 dark:text-[#52525b] text-sm border border-zinc-200 dark:border-[#3f3f46] bg-zinc-100 dark:bg-zinc-800 rounded-lg px-5 py-2.5 flex-shrink-0">
              Tournament Full
            </span>
          )}
        </div>
      </div>

      {/* Leaderboard */}
      <div className="bg-white dark:bg-[#111111] border border-zinc-200 dark:border-[#27272a] rounded-xl overflow-hidden shadow-sm dark:shadow-none transition-colors">
        {/* Leaderboard Header */}
        <div className="px-4 py-3 border-b border-zinc-200 dark:border-[#27272a] flex items-center justify-between">
          <div className="flex items-center gap-2">
            <h2 className="text-zinc-900 dark:text-white text-base font-semibold">Leaderboard</h2>
            {isLive && (
              <div className="flex items-center gap-1.5 px-2 py-0.5 bg-green-950/60 rounded-md">
                <span className="w-1.5 h-1.5 rounded-full bg-green-400 animate-pulse-dot" />
                <span className="text-green-400 text-xs font-mono">LIVE</span>
              </div>
            )}
            {tournament.status === 'COMPLETED' && (
              <span className="text-zinc-500 dark:text-[#52525b] text-xs px-2 py-0.5 bg-zinc-100 dark:bg-zinc-800 rounded-md border border-zinc-200 dark:border-zinc-700">
                Final Results
              </span>
            )}
          </div>
          <span className="text-zinc-400 dark:text-[#52525b] text-xs font-medium">
            {sortedLeaderboard.length} players
          </span>
        </div>

        {/* Column headers */}
        <div className="flex items-center px-4 py-2 border-b border-zinc-200 dark:border-[#27272a] bg-zinc-50/50 dark:bg-[#0a0a0a]/50">
          <div className="w-10 flex-shrink-0">
            <span className="text-zinc-400 dark:text-[#52525b] text-xs uppercase tracking-wider font-semibold">#</span>
          </div>
          <div className="flex-1">
            <span className="text-zinc-400 dark:text-[#52525b] text-xs uppercase tracking-wider font-semibold">Player</span>
          </div>
          <div className="w-28 text-right">
            <span className="text-zinc-400 dark:text-[#52525b] text-xs uppercase tracking-wider font-semibold">Score</span>
          </div>
          <div className="w-20 text-right">
            <span className="text-zinc-400 dark:text-[#52525b] text-xs uppercase tracking-wider font-semibold">Games</span>
          </div>
        </div>

        {sortedLeaderboard.length === 0 ? (
          <div className="py-16 text-center text-zinc-400 dark:text-[#52525b] text-sm">
            No players have joined yet.
          </div>
        ) : useVirtual ? (
          <VirtualLeaderboard entries={sortedLeaderboard} />
        ) : (
          <StandardLeaderboard entries={sortedLeaderboard} />
        )}

        {/* Top player callout */}
        {topPlayer && tournament.status !== 'UPCOMING' && (
          <div className="border-t border-zinc-200 dark:border-[#27272a] px-4 py-3 bg-zinc-50/50 dark:bg-[#0a0a0a]/50 flex items-center justify-between">
            <span className="text-zinc-400 dark:text-[#52525b] text-xs font-medium">
              {isLive ? '🔥 Current leader:' : '🏆 Winner:'}
            </span>
            <span className="text-amber-600 dark:text-amber-400 text-sm font-semibold">
              {topPlayer.playerName} — {formatScore(topPlayer.score)} pts
            </span>
          </div>
        )}
      </div>
    </div>
  );
}
