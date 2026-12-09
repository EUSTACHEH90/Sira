import "server-only";
import { and, asc, desc, eq, gt, or } from "drizzle-orm";
import { alias } from "drizzle-orm/pg-core";
import { db } from "@/db";
import { bookedSeats, bookings, cities, companies, payments, trips } from "@/db/schema";

export async function getTripForBooking(tripId: number) {
  const fromCity = alias(cities, "from_city");
  const toCity = alias(cities, "to_city");

  const [row] = await db
    .select({
      id: trips.id,
      departureAt: trips.departureAt,
      priceXof: trips.priceXof,
      totalSeats: trips.totalSeats,
      companyName: companies.name,
      companySlug: companies.slug,
      fromName: fromCity.name,
      fromSlug: fromCity.slug,
      toName: toCity.name,
      toSlug: toCity.slug,
    })
    .from(trips)
    .innerJoin(companies, eq(companies.id, trips.companyId))
    .innerJoin(fromCity, eq(fromCity.id, trips.fromCityId))
    .innerJoin(toCity, eq(toCity.id, trips.toCityId))
    .where(eq(trips.id, tripId))
    .limit(1);
  return row ?? null;
}

/** Places prises : réservations payées + réservations en attente non expirées. */
export async function getTakenSeatNumbers(tripId: number, now: Date): Promise<number[]> {
  const rows = await db
    .select({ seat: bookedSeats.seatNumber })
    .from(bookedSeats)
    .innerJoin(bookings, eq(bookings.id, bookedSeats.bookingId))
    .where(
      and(
        eq(bookedSeats.tripId, tripId),
        or(eq(bookings.status, "paid"), and(eq(bookings.status, "pending"), gt(bookings.expiresAt, now))),
      ),
    );
  return rows.map((r) => r.seat).sort((a, b) => a - b);
}

export async function getBookingByToken(token: string) {
  const fromCity = alias(cities, "from_city");
  const toCity = alias(cities, "to_city");

  const [booking] = await db
    .select({
      id: bookings.id,
      status: bookings.status,
      expiresAt: bookings.expiresAt,
      contactPhone: bookings.contactPhone,
      tripId: trips.id,
      departureAt: trips.departureAt,
      priceXof: trips.priceXof,
      companyName: companies.name,
      companySlug: companies.slug,
      fromName: fromCity.name,
      toName: toCity.name,
    })
    .from(bookings)
    .innerJoin(trips, eq(trips.id, bookings.tripId))
    .innerJoin(companies, eq(companies.id, trips.companyId))
    .innerJoin(fromCity, eq(fromCity.id, trips.fromCityId))
    .innerJoin(toCity, eq(toCity.id, trips.toCityId))
    .where(eq(bookings.accessToken, token))
    .limit(1);
  if (!booking) return null;

  const seats = await db
    .select({
      seatNumber: bookedSeats.seatNumber,
      passengerName: bookedSeats.passengerName,
      ticketCode: bookedSeats.ticketCode,
    })
    .from(bookedSeats)
    .where(eq(bookedSeats.bookingId, booking.id))
    .orderBy(asc(bookedSeats.seatNumber));

  return { ...booking, seats };
}

export async function getInitiatedPayment(bookingId: number) {
  const [row] = await db
    .select({ provider: payments.provider, amountXof: payments.amountXof })
    .from(payments)
    .where(and(eq(payments.bookingId, bookingId), eq(payments.status, "initiated")))
    .orderBy(desc(payments.id))
    .limit(1);
  return row ?? null;
}