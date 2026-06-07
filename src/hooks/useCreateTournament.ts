import { useMutation, useQueryClient } from '@tanstack/react-query';
import type { CreateTournamentPayload, Tournament } from '../mocks/types';
import { useToast } from './useToast';

/**
 * Mutation hook for creating a new tournament.
 * Invalidates the tournaments list on success and shows toast notifications.
 */
export function useCreateTournament() {
  const queryClient = useQueryClient();
  const { showToast } = useToast();

  return useMutation<Tournament, Error, CreateTournamentPayload>({
    mutationFn: async (payload) => {
      const res = await fetch('/api/tournaments', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(payload),
      });
      if (!res.ok) {
        const err = await res.json() as { message: string };
        throw new Error(err.message ?? 'Failed to create tournament');
      }
      return res.json() as Promise<Tournament>;
    },
    onSuccess: () => {
      void queryClient.invalidateQueries({ queryKey: ['tournaments'] });
      showToast({ type: 'success', message: 'Tournament created successfully!' });
    },
    onError: (error) => {
      showToast({ type: 'error', message: error.message });
    },
  });
}
