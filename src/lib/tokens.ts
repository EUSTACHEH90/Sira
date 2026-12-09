import { randomBytes, randomInt } from "node:crypto";

/** Jeton d'accès : 24 octets aléatoires en base64url = 32 caractères. */
export const TOKEN_RE = /^[A-Za-z0-9_-]{32}$/;
export const TICKET_CODE_RE = /^[A-HJ-NP-Z2-9]{4}-[A-HJ-NP-Z2-9]{4}-[A-HJ-NP-Z2-9]{4}$/;

// Sans I, O, 0 et 1, pour éviter les confusions à la lecture
const ALPHABET = "ABCDEFGHJKLMNPQRSTUVWXYZ23456789";

export function newAccessToken(): string {
  return randomBytes(24).toString("base64url");
}

/** Code de billet imprévisible, ex. K7QM-2XHD-9PTR (60 bits aléatoires). */
export function newTicketCode(): string {
  const chars = Array.from({ length: 12 }, () => ALPHABET[randomInt(ALPHABET.length)]);
  return [chars.slice(0, 4), chars.slice(4, 8), chars.slice(8, 12)].map((g) => g.join("")).join("-");
}

export function newPaymentRef(): string {
  return `SIM-${randomBytes(8).toString("hex")}`;
}

/** Contenu du QR code : le contrôleur le scanne et le vérifie côté serveur. */
export function qrPayload(ticketCode: string): string {
  return `SIRA:${ticketCode}`;
}