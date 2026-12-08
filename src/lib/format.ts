const TIME_ZONE = "Africa/Ouagadougou";

export function formatXof(amount: number): string {
  return new Intl.NumberFormat("fr-FR", {
    style: "currency",
    currency: "XOF",
    maximumFractionDigits: 0,
  }).format(amount);
}

export function formatDate(date: Date | string): string {
  return new Intl.DateTimeFormat("fr-FR", {
    weekday: "long",
    day: "numeric",
    month: "long",
    timeZone: TIME_ZONE,
  }).format(new Date(date));
}

export function formatTime(date: Date | string): string {
  return new Intl.DateTimeFormat("fr-FR", {
    hour: "2-digit",
    minute: "2-digit",
    timeZone: TIME_ZONE,
  }).format(new Date(date));
}

/** Retourne un numéro burkinabè au format +226XXXXXXXX, ou null s'il est invalide. */
export function normalizeBfPhone(input: string): string | null {
  let d = input.replace(/[^\d+]/g, "");
  if (d.startsWith("+")) d = d.slice(1);
  else if (d.startsWith("00")) d = d.slice(2);
  if (d.length === 11 && d.startsWith("226")) d = d.slice(3);
  return /^\d{8}$/.test(d) ? `+226${d}` : null;
}

/** Ex. « lun. 8 », pour les puces de la bande de jours. */
export function formatDayChip(date: Date | string): string {
  return new Intl.DateTimeFormat("fr-FR", {
    weekday: "short",
    day: "numeric",
    timeZone: TIME_ZONE,
  }).format(new Date(date));
}

/** Heure de départ (0-23) au Burkina Faso, pour filtrer matin / après-midi / soir. */
export function hourInBf(date: Date | string): number {
  const h = new Intl.DateTimeFormat("fr-FR", {
    hour: "2-digit",
    hourCycle: "h23",
    timeZone: TIME_ZONE,
  }).format(new Date(date));
  return Number.parseInt(h, 10);
}