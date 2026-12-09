import "server-only";
import { and, count, eq, gt, inArray, lte } from "drizzle-orm";
import { db } from "@/db";
import { bookedSeats, bookings, payments, trips } from "@/db/schema";
import { BOOKING_CUTOFF_MINUTES, HOLD_MINUTES, MAX_ACTIVE_HOLDS_PER_PHONE } from "@/lib/constants";
import { newAccessToken, newPaymentRef, newTicketCode } from "@/lib/tokens";
import { getTakenSeatNumbers, getTripForBooking } from "./queries";
import type { HoldInput } from "./validation";

export type HoldResult =
  | { ok: true; token: string }
  | { ok: false; reason: "not_found" | "closed" | "invalid_seat" | "limit" | "retry" }
  | { ok: false; reason: "taken"; taken: number[] };

/** Erreur PostgreSQL 23505 (violation d'unicité), même enveloppée par le pilote. */
function isUniqueViolation(err: unknown): boolean {
  let e: unknown = err;
  for (let i = 0; i < 4 && typeof e === "object" && e !== null; i++) {
    if ((e as { code?: unknown }).code === "23505") return true;
    e = (e as { cause?: unknown }).cause;
  }
  return false;
}

/** Libère les places des réservations en attente dont le délai est dépassé. */
export async function releaseExpiredHolds(tripId: number, now: Date) {
  const expired = db
    .select({ id: bookings.id })
    .from(bookings)
    .where(and(eq(bookings.status, "pending"), lte(bookings.expiresAt, now)));

  await db.delete(bookedSeats).where(and(eq(bookedSeats.tripId, tripId), inArray(bookedSeats.bookingId, expired)));
  await db
    .update(bookings)
    .set({ status: "expired" })
    .where(and(eq(bookings.tripId, tripId), eq(bookings.status, "pending"), lte(bookings.expiresAt, now)));
}

/**
 * Bloque les places. Les places sont insérées en UNE requête : la contrainte d'unicité
 * (voyage + numéro de place) fait échouer l'ensemble si une seule est déjà prise.
 */
export async function holdSeats(input: HoldInput, now = new Date()): Promise<HoldResult> {
  const trip = await getTripForBooking(input.tripId);
  if (!trip) return { ok: false, reason: "not_found" };
  if (trip.departureAt.getTime() < now.getTime() + BOOKING_CUTOFF_MINUTES * 60_000) {
    return { ok: false, reason: "closed" };
  }
  if (input.seats.some((s) => s.seatNumber > trip.totalSeats)) return { ok: false, reason: "invalid_seat" };

  await releaseExpiredHolds(trip.id, now);

  const [{ active }] = await db
    .select({ active: count() })
    .from(bookings)
    .where(
      and(eq(bookings.contactPhone, input.phone), eq(bookings.status, "pending"), gt(bookings.expiresAt, now)),
    );
  if (active >= MAX_ACTIVE_HOLDS_PER_PHONE) return { ok: false, reason: "limit" };

  const token = newAccessToken();
  const [booking] = await db
    .insert(bookings)
    .values({
      tripId: trip.id,
      accessToken: token,
      contactName: input.seats[0].passengerName,
      contactPhone: input.phone,
      contactEmail: input.email,
      status: "pending",
      expiresAt: new Date(now.getTime() + HOLD_MINUTES * 60_000),
    })
    .returning({ id: bookings.id });

  try {
    await db.insert(bookedSeats).values(
      input.seats.map((s) => ({
        bookingId: booking.id,
        tripId: trip.id,
        seatNumber: s.seatNumber,
        passengerName: s.passengerName,
        ticketCode: newTicketCode(),
      })),
    );
  } catch (err) {
    await db.delete(bookings).where(eq(bookings.id, booking.id)); // les places n'ont pas été insérées
    if (!isUniqueViolation(err)) throw err;
    const taken = (await getTakenSeatNumbers(trip.id, now)).filter((n) => input.seats.some((s) => s.seatNumber === n));
    return taken.length > 0 ? { ok: false, reason: "taken", taken } : { ok: false, reason: "retry" };
  }

  return { ok: true, token };
}

/** Annule une réservation en attente et libère ses places. */
export async function cancelHold(token: string): Promise<number | null> {
  // Le changement de statut est conditionnel : si le paiement vient d'aboutir, rien n'est supprimé.
  const [booking] = await db
    .update(bookings)
    .set({ status: "cancelled" })
    .where(and(eq(bookings.accessToken, token), eq(bookings.status, "pending")))
    .returning({ id: bookings.id, tripId: bookings.tripId });
  if (!booking) return null;

  await db.delete(bookedSeats).where(eq(bookedSeats.bookingId, booking.id));
  return booking.tripId;
}

export type PayStart = { ok: true } | { ok: false; reason: "not_found" | "expired" | "paid" };

/** Ouvre une demande de paiement. Le montant vient de la base, jamais du navigateur. */
export async function startSimulatedPayment(token: string, operatorId: string, now = new Date()): Promise<PayStart> {
  const [booking] = await db
    .select({
      id: bookings.id,
      status: bookings.status,
      expiresAt: bookings.expiresAt,
      price: trips.priceXof,
    })
    .from(bookings)
    .innerJoin(trips, eq(trips.id, bookings.tripId))
    .where(eq(bookings.accessToken, token))
    .limit(1);

  if (!booking) return { ok: false, reason: "not_found" };
  if (booking.status === "paid") return { ok: false, reason: "paid" };
  if (booking.status !== "pending" || booking.expiresAt <= now) return { ok: false, reason: "expired" };

  const [{ seats }] = await db
    .select({ seats: count() })
    .from(bookedSeats)
    .where(eq(bookedSeats.bookingId, booking.id));
  if (seats === 0) return { ok: false, reason: "expired" };

  await db
    .update(payments)
    .set({ status: "failed" })
    .where(and(eq(payments.bookingId, booking.id), eq(payments.status, "initiated")));
  await db.insert(payments).values({
    bookingId: booking.id,
    provider: `simulation:${operatorId}`,
    providerRef: newPaymentRef(),
    amountXof: booking.price * seats,
    status: "initiated",
  });
  return { ok: true };
}

/**
 * Finalisation d'un paiement : à appeler depuis la simulation ou, plus tard, depuis le webhook
 * du prestataire (après vérification de la signature et du montant). Idempotente.
 * Si le paiement arrive après l'expiration, il est marqué « failed » : il faudra le rembourser.
 */
export async function finalizePayment(paymentId: number, bookingId: number, now = new Date()): Promise<boolean> {
  const [paid] = await db
    .update(bookings)
    .set({ status: "paid" })
    .where(and(eq(bookings.id, bookingId), eq(bookings.status, "pending"), gt(bookings.expiresAt, now)))
    .returning({ id: bookings.id });

  if (!paid) {
    await db.update(payments).set({ status: "failed" }).where(eq(payments.id, paymentId));
    return false;
  }
  await db
    .update(payments)
    .set({ status: "succeeded" })
    .where(and(eq(payments.id, paymentId), eq(payments.status, "initiated")));
  return true;
}

export type PayConfirm = { ok: true } | { ok: false; reason: "not_found" | "expired" | "no_payment" };

export async function confirmSimulatedPayment(token: string, now = new Date()): Promise<PayConfirm> {
  const [booking] = await db
    .select({ id: bookings.id, status: bookings.status })
    .from(bookings)
    .where(eq(bookings.accessToken, token))
    .limit(1);
  if (!booking) return { ok: false, reason: "not_found" };
  if (booking.status === "paid") return { ok: true }; // déjà payé : idempotent

  const [payment] = await db
    .select({ id: payments.id })
    .from(payments)
    .where(and(eq(payments.bookingId, booking.id), eq(payments.status, "initiated")))
    .limit(1);
  if (!payment) return { ok: false, reason: "no_payment" };

  const done = await finalizePayment(payment.id, booking.id, now);
  return done ? { ok: true } : { ok: false, reason: "expired" };
}