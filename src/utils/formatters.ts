import { formatDistanceToNow, format, isPast, isToday } from 'date-fns';

/**
 * Returns a relative time string (e.g. "2 hours ago", "in 3 days")
 */
export function formatRelativeTime(dateStr: string): string {
  const date = new Date(dateStr);
  if (isNaN(date.getTime())) return 'Invalid date';
  return formatDistanceToNow(date, { addSuffix: true });
}

/**
 * Returns a formatted absolute datetime string for tooltips
 */
export function formatAbsoluteTime(dateStr: string): string {
  const date = new Date(dateStr);
  if (isNaN(date.getTime())) return 'Invalid date';
  if (isToday(date)) {
    return `Today at ${format(date, 'h:mm a')}`;
  }
  return format(date, 'MMM d, yyyy · h:mm a');
}

/**
 * Returns a short number string (e.g. 1200 → "1.2K")
 */
export function formatNumber(n: number): string {
  if (n >= 1000) {
    return `${(n / 1000).toFixed(1)}K`;
  }
  return n.toString();
}

/**
 * Returns whether a date is in the past
 */
export function isInPast(dateStr: string): boolean {
  return isPast(new Date(dateStr));
}

/**
 * Formats a score with comma separators
 */
export function formatScore(score: number): string {
  return score.toLocaleString();
}
