import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import { connection } from "next/server";
import { Container } from "@/components/ui/container";
import { BookingForm } from "@/features/booking/components/booking-form";
import { TripSummary } from "@/features/booking/components/trip-summary";
import { getTakenSeatNumbers, getTripForBooking } from "@/features/booking/queries";
import { toIsoDay } from "@/features/search/dates";
import { BOOKING_CUTOFF_MINUTES, MAX_SEATS_PER_BOOKING } from "@/lib/constants";
import { formatXof } from "@/lib/format";

export const metadata: Metadata = {
  title: "Choisir mes places",
  robots: { index: false, follow: false },
};

type Props = { params: Promise<{ tripId: string }> };

function Notice({ title, text, href, cta }: { title: string; text: string; href: string; cta: string }) {
  return (
    <div role="alert" className="rounded-3xl border border-line bg-surface p-8 text-center shadow-sm">
      <p className="text-xl font-bold">{title}</p>
      <p className="mx-auto mt-2 max-w-md text-muted">{text}</p>
      <Link
        href={href}
        className="mt-6 inline-flex min-h-12 items-center rounded-xl bg-brand px-6 font-bold text-brand-ink"
      >
        {cta}
      </Link>
    </div>
  );
}

export default async function ReservationPage({ params }: Props) {
  await connection();
  const { tripId } = await params;
  if (!/^\d{1,9}$/.test(tripId)) notFound();

  const trip = await getTripForBooking(Number(tripId));
  if (!trip) notFound();

  const now = new Date();
  const closed = trip.departureAt.getTime() < now.getTime() + BOOKING_CUTOFF_MINUTES * 60_000;
  const taken = closed ? [] : await getTakenSeatNumbers(trip.id, now);
  const seatsLeft = trip.totalSeats - taken.length;

  const back = `/recherche?${new URLSearchParams({
    from: trip.fromSlug,
    to: trip.toSlug,
    date: toIsoDay(trip.departureAt),
    company: trip.companySlug,
  }).toString()}`;

  return (
    <>
      <section className="hero-bg text-white">
        <Container className="pb-24 pt-8">
          <Link href={back} className="text-sm text-white/70 hover:text-white">
            ← Retour aux départs
          </Link>
          <TripSummary
            className="mt-5"
            companyName={trip.companyName}
            companySlug={trip.companySlug}
            fromName={trip.fromName}
            toName={trip.toName}
            departureAt={trip.departureAt}
          />
          <p className="mt-5 inline-flex rounded-full bg-accent px-4 py-1.5 text-sm font-bold text-deep">
            {formatXof(trip.priceXof)} par place
          </p>
        </Container>
      </section>

      <Container className="relative z-10 -mt-14 pb-12">
        {closed ? (
          <Notice
            title="Réservations fermées"
            text="Ce départ est trop proche ou déjà parti. Choisissez un autre horaire."
            href={back}
            cta="Voir les autres départs"
          />
        ) : seatsLeft <= 0 ? (
          <Notice
            title="Ce départ est complet"
            text="Toutes les places sont prises. Choisissez un autre horaire."
            href={back}
            cta="Voir les autres départs"
          />
        ) : (
          <BookingForm
            tripId={trip.id}
            totalSeats={trip.totalSeats}
            priceXof={trip.priceXof}
            initialTaken={taken}
            maxSeats={MAX_SEATS_PER_BOOKING}
          />
        )}
      </Container>
    </>
  );
}