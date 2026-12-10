export const HOLD_MINUTES = 10; // durée de blocage des places avant paiement
export const MAX_SEATS_PER_BOOKING = 6;
export const BOOKING_CUTOFF_MINUTES = 30; // plus de réservation moins de 30 min avant le départ
export const MAX_ACTIVE_HOLDS_PER_PHONE = 2; // réservations en attente simultanées par numéro

export const NAV = [
  { label: "Compagnies", href: "/#compagnies" },
  { label: "Trajets", href: "/trajets" },
] as const;

export const HONEYPOT_FIELD = "hp_9f3a";