import { lazy, Suspense } from 'react';
import { BrowserRouter, Routes, Route, Navigate } from 'react-router-dom';
import { QueryClient, QueryClientProvider } from '@tanstack/react-query';
import { AppShell } from './components/layout/AppShell';
import { Spinner } from './components/ui/Spinner';
import { ErrorBoundary } from './components/ui/ErrorBoundary';

/**
 * Code-split pages via React.lazy to reduce initial bundle size.
 * Each page is loaded only when the route is first visited.
 */
const TournamentsPage = lazy(() => import('./pages/TournamentsPage'));
const TournamentDetailPage = lazy(() => import('./pages/TournamentDetailPage'));

const queryClient = new QueryClient({
  defaultOptions: {
    queries: {
      retry: 1,
      refetchOnWindowFocus: false,
    },
  },
});

function PageFallback() {
  return (
    <div className="flex items-center justify-center py-32">
      <Spinner size="lg" />
    </div>
  );
}

function NotFoundPage() {
  return (
    <div className="flex flex-col items-center justify-center py-32 gap-6">
      <div className="text-7xl">🏚️</div>
      <div className="text-center">
        <h1 className="text-zinc-900 dark:text-white text-2xl font-medium mb-2">Page Not Found</h1>
        <p className="text-zinc-500 dark:text-[#52525b] text-sm">
          The page you're looking for doesn't exist.
        </p>
      </div>
      <a
        href="/tournaments"
        className="bg-indigo-600 hover:bg-indigo-500 text-white rounded-lg text-sm font-medium px-4 py-2 transition-colors"
      >
        ← Back to Tournaments
      </a>
    </div>
  );
}

export default function App() {
  return (
    <QueryClientProvider client={queryClient}>
      <BrowserRouter>
        <AppShell>
          <ErrorBoundary>
            <Suspense fallback={<PageFallback />}>
              <Routes>
                <Route path="/" element={<Navigate to="/tournaments" replace />} />
                <Route path="/tournaments" element={<TournamentsPage />} />
                <Route path="/tournaments/:id" element={<TournamentDetailPage />} />
                <Route path="*" element={<NotFoundPage />} />
              </Routes>
            </Suspense>
          </ErrorBoundary>
        </AppShell>
      </BrowserRouter>
    </QueryClientProvider>
  );
}
