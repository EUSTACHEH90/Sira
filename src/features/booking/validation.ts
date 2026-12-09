import { MAX_SEATS_PER_BOOKING } from "@/lib/constants";
import { normalizeBfPhone } from "@/lib/format";

export type HoldInput = {
  tripId: number;
  seats: { seatNumber: number; passengerName: string }[];
  phone: string; // normalisé : +226XXXXXXXX
  email: string | null;
};

export type HoldErrors = {
  form?: string;
  phone?: string;
  email?: string;
  passengers?: Record<number, string>;
};

type FormLike = {
  get(name: string): FormDataEntryValue | null;
  getAll(name: string): FormDataEntryValue[];
};

export type ParseResult = { ok: true; data: HoldInput } | { ok: false; errors: HoldErrors };

const NAME_RE = /^[A-Za-zÀ-ÖØ-öø-ÿŒœ][A-Za-zÀ-ÖØ-öø-ÿŒœ' .-]{1,79}$/;
const EMAIL_RE = /^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/;

const fail = (message: string): ParseResult => ({ ok: false, errors: { form: message } });

export function parseHoldForm(form: FormLike): ParseResult {
  const tripId = Number(form.get("tripId"));
  if (!Number.isInteger(tripId) || tripId <= 0 || tripId > 2_000_000_000) return fail("Départ invalide.");

  const rawSeats = form.getAll("seat").map((v) => Number(v));
  if (rawSeats.length === 0) return fail("Choisissez au moins une place.");
  if (rawSeats.length > MAX_SEATS_PER_BOOKING) {
    return fail(`Vous pouvez réserver ${MAX_SEATS_PER_BOOKING} places au maximum.`);
  }
  if (new Set(rawSeats).size !== rawSeats.length || rawSeats.some((n) => !Number.isInteger(n) || n < 1 || n > 200)) {
    return fail("Sélection de places invalide.");
  }

  const errors: HoldErrors = {};
  const passengerErrors: Record<number, string> = {};

  const seats = rawSeats
    .map((seatNumber) => {
      const name = String(form.get(`passenger_${seatNumber}`) ?? "")
        .trim()
        .replace(/\s+/g, " ")
        .replace(/’/g, "'");
      if (!NAME_RE.test(name)) passengerErrors[seatNumber] = "Saisissez le nom du passager (lettres uniquement).";
      return { seatNumber, passengerName: name };
    })
    .sort((a, b) => a.seatNumber - b.seatNumber);
  if (Object.keys(passengerErrors).length > 0) errors.passengers = passengerErrors;

  const phone = normalizeBfPhone(String(form.get("phone") ?? ""));
  if (!phone) errors.phone = "Saisissez un numéro burkinabè valide (8 chiffres).";

  const email = String(form.get("email") ?? "").trim();
  if (email && (email.length > 200 || !EMAIL_RE.test(email))) errors.email = "Adresse e-mail invalide.";

  if (errors.passengers || errors.phone || errors.email || !phone) return { ok: false, errors };
  return { ok: true, data: { tripId, seats, phone, email: email || null } };
}