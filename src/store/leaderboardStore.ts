import { create } from 'zustand';
import type { LeaderboardEntry } from '../mocks/types';

interface LeaderboardStoreState {
  leaderboards: Record<string, LeaderboardEntry[]>;
  setLeaderboard: (tournamentId: string, entries: LeaderboardEntry[]) => void;
  updateLeaderboard: (tournamentId: string, entries: LeaderboardEntry[]) => void;
  incrementJoined: (tournamentId: string, entry: LeaderboardEntry) => void;
}

export const useLeaderboardStore = create<LeaderboardStoreState>((set) => ({
  leaderboards: {},

  setLeaderboard: (tournamentId, entries) =>
    set((state) => ({
      leaderboards: {
        ...state.leaderboards,
        [tournamentId]: entries,
      },
    })),

  updateLeaderboard: (tournamentId, entries) =>
    set((state) => ({
      leaderboards: {
        ...state.leaderboards,
        [tournamentId]: entries,
      },
    })),

  incrementJoined: (tournamentId, entry) =>
    set((state) => {
      const existing = state.leaderboards[tournamentId] ?? [];
      return {
        leaderboards: {
          ...state.leaderboards,
          [tournamentId]: [...existing, entry],
        },
      };
    }),
}));
