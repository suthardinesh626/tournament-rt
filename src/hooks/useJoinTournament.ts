import { useMutation, useQueryClient } from '@tanstack/react-query';
import { useToast } from './useToast';
import { useLeaderboardStore } from '../store/leaderboardStore';
import type { Tournament, LeaderboardEntry } from '../mocks/types';

interface JoinResponse {
  tournament: Tournament;
  player: LeaderboardEntry;
}

/**
 * Mutation hook to allow a player to join an UPCOMING tournament.
 * Updates query cache, updates Zustand leaderboard store, and triggers a toast message.
 */
export function useJoinTournament(tournamentId: string | undefined) {
  const queryClient = useQueryClient();
  const { showToast } = useToast();
  const { incrementJoined } = useLeaderboardStore();

  return useMutation<JoinResponse, Error, void>({
    mutationFn: async () => {
      if (!tournamentId) throw new Error('Tournament ID is required');
      const res = await fetch(`/api/tournaments/${tournamentId}/join`, {
        method: 'POST',
      });
      if (!res.ok) {
        const err = await res.json() as { message: string };
        throw new Error(err.message ?? 'Failed to join tournament');
      }
      return res.json() as Promise<JoinResponse>;
    },
    onSuccess: (data) => {
      if (tournamentId) {
        // Optimistically add player to Zustand leaderboard
        incrementJoined(tournamentId, data.player);

        // Update TanStack Query cache for detail view
        queryClient.setQueryData<Tournament>(
          ['tournament', tournamentId],
          (old) => {
            if (!old) return old;
            return {
              ...old,
              joinedPlayers: data.tournament.joinedPlayers,
              leaderboard: [...old.leaderboard, data.player],
            };
          }
        );

        // Invalidate listing cache
        void queryClient.invalidateQueries({ queryKey: ['tournaments'] });
      }

      showToast({ type: 'success', message: 'You have successfully joined the tournament!' });
    },
    onError: (error) => {
      showToast({ type: 'error', message: error.message });
    },
  });
}
