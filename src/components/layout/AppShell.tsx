import React from 'react';
import { TopNav } from './TopNav';
import { ToastContainer } from '../ui/Toast';
import { OfflineBanner } from '../ui/OfflineBanner';

interface AppShellProps {
  children: React.ReactNode;
}

export function AppShell({ children }: AppShellProps) {
  return (
    <div className="min-h-screen bg-zinc-50 dark:bg-[#0a0a0a] text-zinc-900 dark:text-white font-sans transition-colors">
      <TopNav />
      <main className="max-w-6xl mx-auto px-6 py-8">{children}</main>
      <ToastContainer />
      <OfflineBanner />
    </div>
  );
}
