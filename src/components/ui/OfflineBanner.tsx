import { useOnlineStatus } from '../../hooks/useOnlineStatus';

export function OfflineBanner() {
  const isOnline = useOnlineStatus();

  if (isOnline) return null;

  return (
    <div
      className="fixed bottom-0 left-0 right-0 z-50 bg-red-950 border-t border-red-900 text-red-400 text-xs text-center py-2 select-none"
      role="status"
      aria-live="polite"
    >
      ● You&apos;re offline — live updates paused
    </div>
  );
}
