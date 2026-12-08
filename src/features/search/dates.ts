const DAY_MS = 86_400_000;

// Le Burkina Faso est à UTC+0 toute l'année : un « jour » local est un jour UTC.
export const MAX_DAYS_AHEAD = 60;
export const ROUTE_SEPARATOR = "-vers-";

export function toIsoDay(d: Date): string {
  return d.toISOString().slice(0, 10);
}

/** Retourne minuit UTC du jour donné (AAAA-MM-JJ), ou null si la date est invalide. */
export function parseIsoDay(s: string): Date | null {
  if (!/^\d{4}-\d{2}-\d{2}$/.test(s)) return null;
  const d = new Date(`${s}T00:00:00.000Z`);
  return Number.isNaN(d.getTime()) || toIsoDay(d) !== s ? null : d;
}

export function addDays(d: Date, n: number): Date {
  return new Date(d.getTime() + n * DAY_MS);
}

export function startOfUtcDay(d: Date): Date {
  return new Date(Date.UTC(d.getUTCFullYear(), d.getUTCMonth(), d.getUTCDate()));
}

export function isBookableDay(day: Date, now: Date): boolean {
  const today = startOfUtcDay(now);
  return day >= today && day <= addDays(today, MAX_DAYS_AHEAD);
}

export function routeSlug(from: string, to: string): string {
  return `${from}${ROUTE_SEPARATOR}${to}`;
}

export function parseRouteSlug(slug: string): { from: string; to: string } | null {
  const parts = slug.split(ROUTE_SEPARATOR);
  if (parts.length !== 2 || !parts[0] || !parts[1]) return null;
  return { from: parts[0], to: parts[1] };
}