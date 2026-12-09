import { index,integer, pgEnum, pgTable, serial, text, timestamp, uniqueIndex } from "drizzle-orm/pg-core";

export const bookingStatus = pgEnum("booking_status", ["pending", "paid", "cancelled", "expired"]);
export const paymentStatus = pgEnum("payment_status", ["initiated", "succeeded", "failed"]);

export const companies = pgTable("companies", {
  id: serial("id").primaryKey(),
  name: text("name").notNull(),
  slug: text("slug").notNull().unique(),
});

export const cities = pgTable("cities", {
  id: serial("id").primaryKey(),
  name: text("name").notNull().unique(),
  slug: text("slug").notNull().unique(),
});

export const trips = pgTable(
  "trips",
  {
    id: serial("id").primaryKey(),
    companyId: integer("company_id").notNull().references(() => companies.id),
    fromCityId: integer("from_city_id").notNull().references(() => cities.id),
    toCityId: integer("to_city_id").notNull().references(() => cities.id),
    departureAt: timestamp("departure_at", { withTimezone: true }).notNull(),
    priceXof: integer("price_xof").notNull(),
    totalSeats: integer("total_seats").notNull().default(50),
  },
  (t) => [
    index("trips_route_departure_idx").on(t.fromCityId, t.toCityId, t.departureAt),
    index("trips_departure_idx").on(t.departureAt),
  ],
);

export const bookings = pgTable(
  "bookings",
  {
    id: serial("id").primaryKey(),
    tripId: integer("trip_id").notNull().references(() => trips.id),
    accessToken: text("access_token").notNull().unique(),
    contactName: text("contact_name").notNull(),
    contactPhone: text("contact_phone").notNull(),
    contactEmail: text("contact_email"),
    status: bookingStatus("status").notNull().default("pending"),
    expiresAt: timestamp("expires_at", { withTimezone: true }).notNull(),
    createdAt: timestamp("created_at", { withTimezone: true }).notNull().defaultNow(),
  },
  (t) => [
    index("bookings_status_expires_idx").on(t.status, t.expiresAt),
    index("bookings_phone_idx").on(t.contactPhone),
    index("bookings_trip_idx").on(t.tripId),
  ],
);

// Une ligne par place. La contrainte d'unicité empêche la double réservation.
// Quand une réservation expire ou est annulée, on supprime ses lignes pour libérer les places.
export const bookedSeats = pgTable(
  "booked_seats",
  {
    id: serial("id").primaryKey(),
    bookingId: integer("booking_id").notNull().references(() => bookings.id, { onDelete: "cascade" }),
    tripId: integer("trip_id").notNull().references(() => trips.id),
    seatNumber: integer("seat_number").notNull(),
    passengerName: text("passenger_name").notNull(),
    ticketCode: text("ticket_code").notNull().unique(),
    checkedInAt: timestamp("checked_in_at", { withTimezone: true }),
  },
  (t) => [
    uniqueIndex("trip_seat_unique").on(t.tripId, t.seatNumber),
    index("booked_seats_booking_idx").on(t.bookingId),
  ],
);

export const payments = pgTable(
  "payments",
  {
    id: serial("id").primaryKey(),
    bookingId: integer("booking_id").notNull().references(() => bookings.id),
    provider: text("provider").notNull(),
    providerRef: text("provider_ref"),
    amountXof: integer("amount_xof").notNull(),
    status: paymentStatus("status").notNull().default("initiated"),
    createdAt: timestamp("created_at", { withTimezone: true }).notNull().defaultNow(),
  },
  (t) => [index("payments_booking_idx").on(t.bookingId)],
);