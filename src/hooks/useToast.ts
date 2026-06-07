import { create } from 'zustand';
import { useCallback } from 'react';

export type ToastType = 'success' | 'error';

export interface Toast {
  id: string;
  type: ToastType;
  message: string;
}

interface ToastStoreState {
  toasts: Toast[];
  addToast: (toast: Omit<Toast, 'id'>) => string;
  removeToast: (id: string) => void;
}

const useToastStore = create<ToastStoreState>((set) => ({
  toasts: [],
  addToast: (toast) => {
    const id = `toast-${Date.now()}-${Math.random().toString(36).slice(2)}`;
    set((state) => ({ toasts: [...state.toasts, { ...toast, id }] }));
    return id;
  },
  removeToast: (id) =>
    set((state) => ({ toasts: state.toasts.filter((t) => t.id !== id) })),
}));

/**
 * Hook to show and dismiss toast notifications.
 * Auto-dismisses after 3 seconds.
 */
export function useToast() {
  const { toasts, addToast, removeToast } = useToastStore();

  const showToast = useCallback(
    (toast: Omit<Toast, 'id'>) => {
      const id = addToast(toast);
      setTimeout(() => removeToast(id), 3000);
    },
    [addToast, removeToast]
  );

  return { toasts, showToast, removeToast };
}
