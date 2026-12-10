"use server";

import { redirect } from "next/navigation";
import { getOperator } from "@/features/payments/operators";
import { MAX_ACTIVE_HOLDS_PER_PHONE, HONEYPOT_FIELD } from "@/lib/constants";
import { env } from "@/lib/env";
import { normalizeBfPhone } from "@/lib/format";
import { rateLimit } from "@/lib/rate-limit";
import { clientIp } from "@/lib/security";
import { TOKEN_RE } from "@/lib/tokens";
import { cancelHold, confirmSimulatedPayment, holdSeats, startSimulatedPayment } from "./service";
import { parseHoldForm, type HoldErrors } from "./validation";

export type HoldState = { errors?: HoldErrors; taken?: number[] };
export type PayState = { error?: string };

const TEN_MIN = 10 * 60_000;

const HOLD_MESSAGES = {
  not_found: "Ce départ n’existe plus.",
  closed: "Les réservations sont fermées pour ce départ.",
  invalid_seat: "Une des places choisies n’existe pas dans ce car.",
  limit: `Vous avez déjà ${MAX_ACTIVE_HOLDS_PER_PHONE} réservations en attente. Finalisez-les ou annulez-les avant d’en créer une autre.`,
  retry: "Impossible de finaliser la réservation. Veuillez réessayer.",
} as const;

export async function holdSeatsAction(_prev: HoldState, formData: FormData): Promise<HoldState> {
  const ip = await clientIp();

  // Plafond large : arrête les rafales de robots sans gêner un humain qui corrige ses erreurs
  const burst = rateLimit(`hold-burst:${ip}`, 60, TEN_MIN);
  if (!burst.ok) return { errors: { form: "Trop de tentatives. Réessayez dans quelques minutes." } };

  // Champ piège : invisible pour un humain, les robots le remplissent
  if (formData.get(HONEYPOT_FIELD)) {
    return { errors: { form: "Une erreur est survenue. Veuillez réessayer." } };
  }

  const parsed = parseHoldForm(formData);
  if (!parsed.ok) return { errors: parsed.errors };

  // Plafond strict : ne compte que les réservations réellement tentées
  const strict = rateLimit(`hold:${ip}`, 8, TEN_MIN);
  if (!strict.ok) {
    return {
      errors: { form: `Trop de réservations en peu de temps. Réessayez dans ${Math.ceil(strict.retryAfterSec / 60)} minute(s).` },
    };
  }

  const result = await holdSeats(parsed.data);
  if (!result.ok) {
    if (result.reason === "taken") {
      const list = result.taken.join(", ");
      return {
        taken: result.taken,
        errors: { form: `La place ${list} vient d’être prise par un autre voyageur. Choisissez-en une autre.` },
      };
    }
    return { errors: { form: HOLD_MESSAGES[result.reason] } };
  }

  redirect(`/paiement/${result.token}`);
}

const PAY_MESSAGES = {
  not_found: "Réservation introuvable.",
  expired: "Votre réservation a expiré. Choisissez de nouvelles places.",
  no_payment: "Aucune demande de paiement en cours. Relancez le paiement.",
} as const;

export async function startPaymentAction(_prev: PayState, formData: FormData): Promise<PayState> {
  const limit = rateLimit(`pay:${await clientIp()}`, 12, TEN_MIN);
  if (!limit.ok) return { error: "Trop de tentatives. Réessayez dans quelques minutes." };

  const token = String(formData.get("token") ?? "");
  if (!TOKEN_RE.test(token)) return { error: PAY_MESSAGES.not_found };

  const operator = getOperator(String(formData.get("operator") ?? ""));
  if (!operator) return { error: "Choisissez votre opérateur Mobile Money." };
  if (!normalizeBfPhone(String(formData.get("phone") ?? ""))) {
    return { error: "Saisissez le numéro Mobile Money (8 chiffres)." };
  }
  if (env.PAYMENT_PROVIDER !== "simulation") return { error: "Le paiement en ligne n’est pas encore ouvert." };

  const result = await startSimulatedPayment(token, operator.id);
  if (!result.ok) {
    if (result.reason === "paid") redirect(`/billet/${token}`);
    if (result.reason === "expired") redirect(`/paiement/${token}`);
    return { error: PAY_MESSAGES.not_found };
  }

  redirect(`/paiement/${token}?etape=attente`);
}

export async function confirmPaymentAction(_prev: PayState, formData: FormData): Promise<PayState> {
  const limit = rateLimit(`confirm:${await clientIp()}`, 20, TEN_MIN);
  if (!limit.ok) return { error: "Trop de tentatives. Réessayez dans quelques minutes." };

  const token = String(formData.get("token") ?? "");
  if (!TOKEN_RE.test(token)) return { error: PAY_MESSAGES.not_found };
  if (env.PAYMENT_PROVIDER !== "simulation") return { error: "La simulation de paiement est désactivée." };

  const result = await confirmSimulatedPayment(token);
  if (!result.ok) {
    if (result.reason === "expired") redirect(`/paiement/${token}`);
    return { error: PAY_MESSAGES[result.reason] };
  }

  redirect(`/billet/${token}`);
}

export async function cancelHoldAction(formData: FormData): Promise<void> {
  const token = String(formData.get("token") ?? "");
  if (!TOKEN_RE.test(token)) redirect("/");
  const tripId = await cancelHold(token);
  redirect(tripId ? `/reservation/${tripId}` : "/");
}