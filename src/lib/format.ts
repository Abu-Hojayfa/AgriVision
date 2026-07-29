/**
 * Human-friendly relative time formatters used across history and home screens.
 * Kept dumb and deterministic so it's easy to swap for `Intl.RelativeTimeFormat`
 * when i18n lands.
 */

export function formatRelativeShort(iso: string, now: Date = new Date()): string {
  const diffH = (now.getTime() - new Date(iso).getTime()) / (60 * 60 * 1000);
  if (diffH < 1) return `${Math.max(1, Math.round(diffH * 60))}m`;
  if (diffH < 24) return `${Math.round(diffH)}h`;
  const d = Math.round(diffH / 24);
  if (d < 7) return `${d}d`;
  return `${Math.round(d / 7)}w`;
}

export function formatRelativeLong(iso: string, now: Date = new Date()): string {
  const diffH = (now.getTime() - new Date(iso).getTime()) / (60 * 60 * 1000);
  if (diffH < 1) return `${Math.max(1, Math.round(diffH * 60))} min ago`;
  if (diffH < 24) return `${Math.round(diffH)} h ago`;
  const days = Math.round(diffH / 24);
  if (days === 1) return 'yesterday';
  if (days < 7) return `${days} d ago`;
  return new Date(iso).toLocaleDateString('en-GB', { day: '2-digit', month: 'short' });
}

export function formatTimestamp(iso: string): string {
  return new Date(iso).toLocaleString('en-GB', {
    day: '2-digit',
    month: 'short',
    hour: '2-digit',
    minute: '2-digit',
  });
}
