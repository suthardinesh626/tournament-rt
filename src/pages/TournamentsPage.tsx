import React, { useState, useCallback, useMemo } from 'react';
import { PageHeader } from '../components/layout/PageHeader';
import { Pagination } from '../components/ui/Pagination';
import { EmptyState } from '../components/ui/EmptyState';
import { SkeletonRow } from '../components/ui/Spinner';
import TournamentRow from '../components/tournaments/TournamentRow';
import CreateTournamentModal from '../components/tournaments/CreateTournamentModal';
import { useTournaments } from '../hooks/useTournaments';
import { useTournamentStore } from '../store/tournamentStore';
import type { TournamentStatus } from '../mocks/types';

type StatusFilter = TournamentStatus | 'ALL';

const STATUS_TABS: { label: string; value: StatusFilter }[] = [
  { label: 'All', value: 'ALL' },
  { label: 'Live', value: 'LIVE' },
  { label: 'Upcoming', value: 'UPCOMING' },
  { label: 'Completed', value: 'COMPLETED' },
];

function useDebounce<T>(value: T, delay: number): T {
  const [debouncedValue, setDebouncedValue] = useState(value);
  React.useEffect(() => {
    const timer = setTimeout(() => setDebouncedValue(value), delay);
    return () => clearTimeout(timer);
  }, [value, delay]);
  return debouncedValue;
}

export default function TournamentsPage() {
  const [isModalOpen, setIsModalOpen] = useState(false);
  const [searchInput, setSearchInput] = useState('');

  const { search, status, page, sortOrder, setSearch, setStatus, setPage, setSortOrder, reset } =
    useTournamentStore();

  const debouncedSearch = useDebounce(searchInput, 300);

  // Apply debounced search to store
  React.useEffect(() => {
    setSearch(debouncedSearch);
  }, [debouncedSearch, setSearch]);

  const { data, isLoading, isError, error } = useTournaments();

  const handleStatusChange = useCallback(
    (s: StatusFilter) => setStatus(s),
    [setStatus]
  );

  const handlePageChange = useCallback(
    (p: number) => setPage(p),
    [setPage]
  );

  const handleSortToggle = useCallback(() => {
    setSortOrder(sortOrder === 'asc' ? 'desc' : 'asc');
  }, [sortOrder, setSortOrder]);

  const handleReset = useCallback(() => {
    setSearchInput('');
    reset();
  }, [reset]);

  const handleOpenModal = useCallback(() => setIsModalOpen(true), []);
  const handleCloseModal = useCallback(() => setIsModalOpen(false), []);

  // Compute total and page info
  const totalText = useMemo(() => {
    if (!data) return '';
    return `${data.total} tournament${data.total !== 1 ? 's' : ''}`;
  }, [data]);

  return (
    <>
      <PageHeader
        title="Tournaments"
        subtitle={data ? totalText : undefined}
        actions={
          <button
            id="new-tournament-btn"
            onClick={handleOpenModal}
            className="bg-indigo-600 hover:bg-indigo-500 text-white rounded-lg text-sm font-medium px-4 py-2 transition-colors"
          >
            + New Tournament
          </button>
        }
      />

      {/* Filters */}
      <div className="flex flex-col sm:flex-row gap-3 mb-6">
        {/* Search */}
        <div className="relative flex-1 max-w-sm">
          <svg
            className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-[#52525b]"
            fill="none"
            stroke="currentColor"
            viewBox="0 0 24 24"
          >
            <path
              strokeLinecap="round"
              strokeLinejoin="round"
              strokeWidth={2}
              d="M21 21l-6-6m2-5a7 7 0 11-14 0 7 7 0 0114 0z"
            />
          </svg>
          <input
            id="tournament-search"
            type="text"
            value={searchInput}
            onChange={(e) => setSearchInput(e.target.value)}
            placeholder="Search tournaments..."
            className="w-full bg-white dark:bg-[#111] border border-zinc-200 dark:border-[#3f3f46] focus:border-indigo-500 rounded-lg pl-9 pr-3 py-2 text-sm text-zinc-900 dark:text-white placeholder-zinc-400 dark:placeholder-[#52525b] outline-none transition-colors"
            aria-label="Search tournaments"
          />
        </div>

        {/* Status Tabs */}
        <div className="flex gap-1 bg-zinc-100 dark:bg-[#111] border border-zinc-200 dark:border-[#27272a] rounded-lg p-1">
          {STATUS_TABS.map((tab) => (
            <button
              key={tab.value}
              id={`status-tab-${tab.value.toLowerCase()}`}
              onClick={() => handleStatusChange(tab.value)}
              className={`px-3 py-1.5 rounded-md text-sm transition-all ${
                status === tab.value
                  ? 'bg-white dark:bg-[#1a1a1a] text-zinc-900 dark:text-white shadow-sm dark:shadow-none'
                  : 'text-zinc-500 dark:text-[#52525b] hover:text-zinc-900 dark:hover:text-[#a1a1aa]'
              }`}
            >
              {tab.label}
            </button>
          ))}
        </div>
      </div>

      {/* Table */}
      <div className="bg-white dark:bg-[#111111] border border-zinc-200 dark:border-[#27272a] rounded-xl overflow-hidden shadow-sm dark:shadow-none">
        <div className="overflow-x-auto">
          <table className="w-full" role="table" aria-label="Tournaments list">
            <thead>
              <tr className="border-b border-zinc-200 dark:border-[#27272a]">
                <th className="px-4 py-3 text-left text-xs font-medium text-zinc-500 dark:text-[#52525b] uppercase tracking-wider">
                  Name
                </th>
                <th className="px-4 py-3 text-left text-xs font-medium text-zinc-500 dark:text-[#52525b] uppercase tracking-wider">
                  Status
                </th>
                <th className="px-4 py-3 text-left text-xs font-medium text-zinc-500 dark:text-[#52525b] uppercase tracking-wider">
                  Players
                </th>
                <th className="px-4 py-3 text-left text-xs font-medium text-zinc-500 dark:text-[#52525b] uppercase tracking-wider">
                  <button
                    id="sort-start-time-btn"
                    onClick={handleSortToggle}
                    className="flex items-center gap-1 hover:text-zinc-900 dark:hover:text-white transition-colors group"
                    aria-label={`Sort by start time ${sortOrder === 'asc' ? 'descending' : 'ascending'}`}
                  >
                    Start Time
                    <span className="text-zinc-400 dark:text-[#3f3f46] group-hover:text-zinc-550 dark:group-hover:text-[#52525b]">
                      {sortOrder === 'asc' ? '↑' : '↓'}
                    </span>
                  </button>
                </th>
                <th className="px-4 py-3 text-left text-xs font-medium text-zinc-500 dark:text-[#52525b] uppercase tracking-wider">
                  Action
                </th>
              </tr>
            </thead>
            <tbody>
              {isLoading ? (
                Array.from({ length: 3 }).map((_, i) => <SkeletonRow key={i} />)
              ) : isError ? (
                <tr>
                  <td colSpan={5} className="px-4 py-16 text-center text-red-400 text-sm">
                    {error instanceof Error ? error.message : 'Failed to load tournaments'}
                  </td>
                </tr>
              ) : data?.data.length === 0 ? (
                <tr>
                  <td colSpan={5}>
                    <EmptyState
                      icon="🏆"
                      title="No tournaments found"
                      description={
                        search || status !== 'ALL'
                          ? 'No tournaments match your current filters.'
                          : 'No tournaments have been created yet.'
                      }
                      action={
                         search || status !== 'ALL' ? (
                          <button
                            onClick={handleReset}
                            className="bg-transparent border border-zinc-200 dark:border-[#3f3f46] hover:border-zinc-400 dark:hover:border-zinc-400 text-zinc-500 dark:text-[#a1a1aa] hover:text-zinc-900 dark:hover:text-white text-sm rounded-lg px-4 py-2 transition-all"
                          >
                            Reset filters
                          </button>
                        ) : (
                          <button
                            onClick={handleOpenModal}
                            className="bg-indigo-600 hover:bg-indigo-500 text-white rounded-lg text-sm font-medium px-4 py-2 transition-colors"
                          >
                            Create your first tournament
                          </button>
                        )
                      }
                    />
                  </td>
                </tr>
              ) : (
                data?.data.map((tournament) => (
                  <TournamentRow key={tournament.id} tournament={tournament} />
                ))
              )}
            </tbody>
          </table>
        </div>

        {/* Pagination */}
        {data && data.totalPages > 1 && (
          <div className="border-t border-zinc-200 dark:border-[#27272a]">
            <Pagination
              page={page}
              totalPages={data.totalPages}
              onPageChange={handlePageChange}
            />
          </div>
        )}
      </div>

      <CreateTournamentModal isOpen={isModalOpen} onClose={handleCloseModal} />
    </>
  );
}
