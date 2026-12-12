export const capitalize = (text: string) =>
  text.charAt(0).toUpperCase() + text.slice(1);

export function formatDuration(seconds: number) {
  seconds = Math.max(0, Math.floor(seconds || 0));
  const hours = Math.floor(seconds / 3600);
  const minutes = Math.floor((seconds % 3600) / 60);
  const remainder = seconds % 60;
  if (hours) return `${hours}h ${minutes}m ${remainder}s`;
  if (minutes) return `${minutes}m ${remainder}s`;
  return `${remainder}s`;
}

export const formatElapsedTime = (ms: number) => formatDuration(ms / 1000);

export function formatVolume(volume: number) {
  if (volume >= 1000) return `${(volume / 1000).toFixed(1)} t`;
  return `${(volume || 0).toLocaleString(undefined, { maximumFractionDigits: 1 })} kg`;
}

export function dateInputValue(timestamp: number) {
  const date = new Date(timestamp);
  const month = String(date.getMonth() + 1).padStart(2, "0");
  const day = String(date.getDate()).padStart(2, "0");
  return `${String(date.getFullYear()).padStart(4, "0")}-${month}-${day}`;
}

export function parseLocalDate(value?: string) {
  if (!value || !/^\d{4}-\d{2}-\d{2}$/.test(value)) return undefined;
  const timestamp = new Date(`${value}T00:00:00`).getTime();
  return Number.isFinite(timestamp) && dateInputValue(timestamp) === value
    ? timestamp
    : undefined;
}
