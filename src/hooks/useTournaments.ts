import { useQuery } from '@tanstack/react-query';
import { useTournamentStore } from '../store/tournamentStore';
import type { PaginatedResponse } from '../mocks/types';

/**
 * Fetches paginated, filtered, sorted tournaments.
 * Reads filter state from Zustand tournamentStore.
 */
export function useTournaments() {
  const { search, status, page, sortOrder } = useTournamentStore();

  const params = new URLSearchParams({
    search,
    status,
    page: String(page),
    pageSize: '10',
    sortOrder,
  });

  return useQuery<PaginatedResponse>({
    queryKey: ['tournaments', { search, status, page, sortOrder }],
    queryFn: async () => {
      const res = await fetch(`/api/tournaments?${params.toString()}`);
      if (!res.ok) throw new Error('Failed to fetch tournaments');
      return res.json() as Promise<PaginatedResponse>;
    },
    staleTime: 30_000,
    refetchOnWindowFocus: false,
  });
}
