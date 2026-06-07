import { useEffect, useCallback } from 'react';
import { useQueryClient } from '@tanstack/react-query';
import { mockSocket } from '../mocks/socket';
import { useLeaderboardStore } from '../store/leaderboardStore';
import type { LeaderboardEntry, TournamentStatus, Tournament } from '../mocks/types';

interface ScoreUpdatePayload {
  tournamentId: string;
  entries: LeaderboardEntry[];
}

interface PlayerJoinedPayload {
  tournamentId: string;
  player: LeaderboardEntry;
  totalJoined: number;
}

interface TournamentStatusPayload {
  tournamentId: string;
  newStatus: TournamentStatus;
}

/**
 * Subscribes to real-time mock socket events for a specific tournament.
 * Handles score updates, player joins, and status changes.
 * Unsubscribes all handlers on unmount to prevent memory leaks.
 */
export function useRealtime(tournamentId: string | null) {
  const queryClient = useQueryClient();
  const { updateLeaderboard, incrementJoined } = useLeaderboardStore();

  const onScoreUpdate = useCallback(
    (data: unknown) => {
      const payload = data as ScoreUpdatePayload;
      if (tournamentId && payload.tournamentId === tournamentId) {
        updateLeaderboard(tournamentId, payload.entries);
      }
    },
    [tournamentId, updateLeaderboard]
  );

  const onPlayerJoined = useCallback(
    (data: unknown) => {
      const payload = data as PlayerJoinedPayload;
      if (tournamentId && payload.tournamentId === tournamentId) {
        incrementJoined(tournamentId, payload.player);
        // Update joinedPlayers count in React Query cache
        queryClient.setQueryData<Tournament>(
          ['tournament', tournamentId],
          (old) => {
            if (!old) return old;
            return { ...old, joinedPlayers: payload.totalJoined };
          }
        );
      }
    },
    [tournamentId, incrementJoined, queryClient]
  );

  const onStatusChange = useCallback(
    (data: unknown) => {
      const payload = data as TournamentStatusPayload;
      if (tournamentId && payload.tournamentId === tournamentId) {
        queryClient.setQueryData<Tournament>(
          ['tournament', tournamentId],
          (old) => {
            if (!old) return old;
            return { ...old, status: payload.newStatus };
          }
        );
        void queryClient.invalidateQueries({ queryKey: ['tournaments'] });
      }
    },
    [tournamentId, queryClient]
  );

  useEffect(() => {
    if (!tournamentId) return;

    mockSocket.on('score:update', onScoreUpdate);
    mockSocket.on('player:joined', onPlayerJoined);
    mockSocket.on('tournament:status', onStatusChange);

    return () => {
      mockSocket.off('score:update', onScoreUpdate);
      mockSocket.off('player:joined', onPlayerJoined);
      mockSocket.off('tournament:status', onStatusChange);
    };
  }, [tournamentId, onScoreUpdate, onPlayerJoined, onStatusChange]);
}
