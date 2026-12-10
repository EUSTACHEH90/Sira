import "server-only";
import { and, asc, count, countDistinct, desc, eq, gt, gte, lt, min, or, sql } from "drizzle-orm";
import { alias } from "drizzle-orm/pg-core";
import { db } from "@/db";
import { bookedSeats, bookings, cities, companies, trips } from "@/db/schema";
import { BOOKING_CUTOFF_MINUTES } from "@/lib/constants";

let citiesCache: { at: number; rows: { id: number; name: string; slug: string }[] } | null = null;
// 10 minutes en production ; en développement, pas de cache pour voir un nouveau seed tout de suite
const CITIES_TTL_MS = process.env.NODE_ENV === "production" ? 10 * 60_000 : 0;

export async function getCities() {
  const now = Date.now();
  if (citiesCache && now - citiesCache.at < CITIES_TTL_MS) return citiesCache.rows;

  const rows = await db
    .select({ id: cities.id, name: cities.name, slug: cities.slug })
    .from(cities)
    .orderBy(asc(cities.name));
  citiesCache = { at: now, rows };
  return rows;
}

/** Places prises : réservations payées + réservations en attente qui n'ont pas expiré. */
function takenSeats(now: Date) {
  return db
    .select({ tripId: bookedSeats.tripId, n: count().as("n") })
    .from(bookedSeats)
    .innerJoin(bookings, eq(bookings.id, bookedSeats.bookingId))
    .where(or(eq(bookings.status, "paid"), and(eq(bookings.status, "pending"), gt(bookings.expiresAt, now))))
    .groupBy(bookedSeats.tripId)
    .as("taken");
}

type SearchInput = {
  fromId: number;
  toId: number;
  start: Date;
  end: Date;
  now: Date;
  limit?: number;
};

export async function searchTrips({ fromId, toId, start, end, now, limit = 60 }: SearchInput) {
  const taken = takenSeats(now);
  const cutoff = new Date(now.getTime() + BOOKING_CUTOFF_MINUTES * 60_000);
  const from = start > cutoff ? start : cutoff;

  return db
    .select({
      id: trips.id,
      departureAt: trips.departureAt,
      priceXof: trips.priceXof,
      seatsLeft: sql<number>`${trips.totalSeats} - coalesce(${taken.n}, 0)`.mapWith(Number),
      companyName: companies.name,
      companySlug: companies.slug,
    })
    .from(trips)
    .innerJoin(companies, eq(companies.id, trips.companyId))
    .leftJoin(taken, eq(taken.tripId, trips.id))
    .where(
      and(
        eq(trips.fromCityId, fromId),
        eq(trips.toCityId, toId),
        gte(trips.departureAt, from),
        lt(trips.departureAt, end),
      ),
    )
    .orderBy(asc(trips.departureAt))
    .limit(limit);
}

export async function getNextDepartureAfter(fromId: number, toId: number, after: Date) {
  const [row] = await db
    .select({ next: min(trips.departureAt) })
    .from(trips)
    .where(and(eq(trips.fromCityId, fromId), eq(trips.toCityId, toId), gte(trips.departureAt, after)));
  return row?.next ?? null;
}

export async function getRouteSummary(fromId: number, toId: number, now: Date, until: Date) {
  const [row] = await db
    .select({
      minPrice: min(trips.priceXof),
      departures: count(),
      companies: countDistinct(trips.companyId),
    })
    .from(trips)
    .where(
      and(
        eq(trips.fromCityId, fromId),
        eq(trips.toCityId, toId),
        gte(trips.departureAt, now),
        lt(trips.departureAt, until),
      ),
    );
  return { minPrice: row?.minPrice ?? null, departures: row?.departures ?? 0, companies: row?.companies ?? 0 };
}

export async function getPopularRoutes(now: Date, limit: number) {
  const fromCity = alias(cities, "from_city");
  const toCity = alias(cities, "to_city");
  

  return db
    .select({
      fromName: fromCity.name,
      fromSlug: fromCity.slug,
      toName: toCity.name,
      toSlug: toCity.slug,
      minPrice: min(trips.priceXof),
      departures: count(),
      companies: countDistinct(trips.companyId),
    })
    .from(trips)
    .innerJoin(fromCity, eq(fromCity.id, trips.fromCityId))
    .innerJoin(toCity, eq(toCity.id, trips.toCityId))
    .where(gte(trips.departureAt, now))
    .groupBy(fromCity.name, fromCity.slug, toCity.name, toCity.slug)
    .orderBy(desc(count()), asc(fromCity.name), asc(toCity.name))
    .limit(limit);
}

export async function getCompanies(now: Date) {
  return db
    .select({
      id: companies.id,
      name: companies.name,
      slug: companies.slug,
      departures: count(trips.id),
      cities: countDistinct(trips.toCityId),
      minPrice: min(trips.priceXof),
    })
    .from(companies)
    .leftJoin(trips, and(eq(trips.companyId, companies.id), gte(trips.departureAt, now)))
    .groupBy(companies.id, companies.name, companies.slug)
    .orderBy(desc(count(trips.id)), asc(companies.name));
}

export async function getCompanyBySlug(slug: string) {
  const [row] = await db
    .select({ id: companies.id, name: companies.name, slug: companies.slug })
    .from(companies)
    .where(eq(companies.slug, slug))
    .limit(1);
  return row ?? null;
}

export async function getCompanyRoutes(companyId: number, now: Date) {
  const fromCity = alias(cities, "from_city");
  const toCity = alias(cities, "to_city");

  return db
    .select({
      fromName: fromCity.name,
      fromSlug: fromCity.slug,
      toName: toCity.name,
      toSlug: toCity.slug,
      minPrice: min(trips.priceXof),
      departures: count(),
      nextDeparture: min(trips.departureAt),
    })
    .from(trips)
    .innerJoin(fromCity, eq(fromCity.id, trips.fromCityId))
    .innerJoin(toCity, eq(toCity.id, trips.toCityId))
    .where(and(eq(trips.companyId, companyId), gte(trips.departureAt, now)))
    .groupBy(fromCity.name, fromCity.slug, toCity.name, toCity.slug)
    .orderBy(asc(fromCity.name), asc(toCity.name));
}