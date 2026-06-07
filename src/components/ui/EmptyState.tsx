import type { ReactNode } from 'react';

interface EmptyStateProps {
  icon?: ReactNode;
  title: string;
  description?: string;
  action?: ReactNode;
}

export function EmptyState({
  icon,
  title,
  description,
  action,
}: EmptyStateProps) {
  return (
    <div className="flex flex-col items-center justify-center py-16 px-4 text-center">
      {icon && (
        <div className="text-[#3f3f46] mb-4 text-5xl">{icon}</div>
      )}
      <h3 className="text-white text-base font-medium mb-1">{title}</h3>
      {description && (
        <p className="text-[#52525b] text-sm mb-6 max-w-xs">{description}</p>
      )}
      {action}
    </div>
  );
}
