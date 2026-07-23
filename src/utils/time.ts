export function formatElapsed(seconds: number): string {
  const safeSeconds = Math.max(0, Math.floor(seconds));
  const hours = Math.floor(safeSeconds / 3600);
  const minutes = Math.floor((safeSeconds % 3600) / 60);
  const secs = safeSeconds % 60;
  if (hours > 0) {
    return `${hours}:${String(minutes).padStart(2, "0")}:${String(secs).padStart(2, "0")}`;
  }
  return `${minutes}:${String(secs).padStart(2, "0")}`;
}

export function elapsedFromTimestamps(startedAt: number | null, completedAt: number | null, now = Date.now()): number {
  if (!startedAt) return 0;
  const end = completedAt ?? now;
  return Math.max(0, Math.floor((end - startedAt) / 1000));
}
