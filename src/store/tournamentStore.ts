import { create } from 'zustand';
import type { TournamentStatus } from '../mocks/types';

type SortOrder = 'asc' | 'desc';

interface TournamentStoreState {
  search: string;
  status: TournamentStatus | 'ALL';
  page: number;
  sortOrder: SortOrder;
  setSearch: (search: string) => void;
  setStatus: (status: TournamentStatus | 'ALL') => void;
  setPage: (page: number) => void;
  setSortOrder: (sortOrder: SortOrder) => void;
  reset: () => void;
}

const defaultState = {
  search: '',
  status: 'ALL' as TournamentStatus | 'ALL',
  page: 1,
  sortOrder: 'asc' as SortOrder,
};

export const useTournamentStore = create<TournamentStoreState>((set) => ({
  ...defaultState,
  setSearch: (search) => set({ search, page: 1 }),
  setStatus: (status) => set({ status, page: 1 }),
  setPage: (page) => set({ page }),
  setSortOrder: (sortOrder) => set({ sortOrder }),
  reset: () => set(defaultState),
}));
