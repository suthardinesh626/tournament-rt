import { useToast } from '../../hooks/useToast';

function CheckIcon() {
  return (
    <svg className="w-4 h-4 text-green-400 flex-shrink-0" fill="none" stroke="currentColor" viewBox="0 0 24 24">
      <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M5 13l4 4L19 7" />
    </svg>
  );
}

function XIcon({ color = 'red' }: { color?: string }) {
  return (
    <svg className={`w-4 h-4 text-${color}-400 flex-shrink-0`} fill="none" stroke="currentColor" viewBox="0 0 24 24">
      <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M6 18L18 6M6 6l12 12" />
    </svg>
  );
}

export function ToastContainer() {
  const { toasts, removeToast } = useToast();

  return (
    <div
      className="fixed bottom-6 right-6 z-[60] flex flex-col gap-2 pointer-events-none"
      aria-live="polite"
      aria-label="Notifications"
    >
      {toasts.map((toast) => (
        <div
          key={toast.id}
          className="bg-[#1a1a1a] border border-[#3f3f46] rounded-lg px-4 py-3 text-sm flex items-center gap-3 min-w-[280px] max-w-sm pointer-events-auto animate-slide-in-right shadow-xl"
          role="alert"
        >
          {toast.type === 'success' ? <CheckIcon /> : <XIcon />}
          <span className="text-white flex-1">{toast.message}</span>
          <button
            onClick={() => removeToast(toast.id)}
            className="text-[#52525b] hover:text-white transition-colors"
            aria-label="Dismiss notification"
          >
            <XIcon color="zinc" />
          </button>
        </div>
      ))}
    </div>
  );
}
