import { useQuery } from '@tanstack/react-query';
import type { Tournament } from '../mocks/types';

/**
 * Fetches a single tournament by ID including its leaderboard.
 * Disabled when id is falsy to prevent empty requests.
 */
export function useTournamentDetail(id: string | undefined) {
  return useQuery<Tournament>({
    queryKey: ['tournament', id],
    queryFn: async () => {
      const res = await fetch(`/api/tournaments/${id}`);
      if (!res.ok) {
        const err = await res.json() as { message: string };
        throw new Error(err.message ?? 'Failed to fetch tournament');
      }
      return res.json() as Promise<Tournament>;
    },
    staleTime: 60_000,
    enabled: !!id,
  });
}
