import type { Metadata } from "next";
import Link from "next/link";
import { notFound, redirect } from "next/navigation";
import { connection } from "next/server";
import { Container } from "@/components/ui/container";
import { TicketActions } from "@/features/booking/components/ticket-actions";
import { TicketCard } from "@/features/booking/components/ticket-card";
import { getBookingByToken } from "@/features/booking/queries";
import { siteConfig } from "@/lib/site";
import { TOKEN_RE } from "@/lib/tokens";

export const metadata: Metadata = {
  title: "Votre billet",
  robots: { index: false, follow: false },
  referrer: "no-referrer",
};

type Props = { params: Promise<{ token: string }> };

export default async function TicketPage({ params }: Props) {
  await connection();
  const { token } = await params;
  if (!TOKEN_RE.test(token)) notFound();

  const booking = await getBookingByToken(token);
  if (!booking) notFound();

  if (booking.status !== "paid") {
    if (booking.status === "pending" && booking.expiresAt > new Date()) redirect(`/paiement/${token}`);
    return (
      <Container className="py-20">
        <div role="alert" className="mx-auto max-w-lg rounded-3xl border border-line bg-surface p-8 text-center shadow-sm">
          <p className="text-xl font-bold">Billet indisponible</p>
          <p className="mt-2 text-muted">Cette réservation n’a pas été payée ou a expiré.</p>
          <Link
            href="/"
            className="mt-6 inline-flex min-h-12 items-center rounded-xl bg-brand px-6 font-bold text-brand-ink"
          >
            Retour à l’accueil
          </Link>
        </div>
      </Container>
    );
  }

  return (
    <>
      <section className="hero-bg text-white print:hidden">
        <Container className="pb-20 pt-10">
          <p className="inline-flex items-center gap-2 rounded-full bg-white/10 px-4 py-1.5 text-sm font-bold ring-1 ring-white/20">
            <span aria-hidden="true" className="size-2 rounded-full bg-accent" />
            Paiement confirmé
          </p>
          <h1 className="mt-4 font-display text-3xl font-extrabold tracking-tight sm:text-5xl">
            Votre billet est prêt
          </h1>
          <p className="mt-3 max-w-xl text-lg text-white/80">
            Enregistrez le QR code sur votre téléphone : vous le présenterez au départ, même sans connexion.
          </p>
        </Container>
      </section>

      <Container className="relative z-10 -mt-10 space-y-6 pb-12 print:mt-0">
        <TicketActions title={`Billet ${booking.fromName} - ${booking.toName}`} />

        {booking.seats.map((s) => (
          <TicketCard
            key={s.ticketCode}
            companyName={booking.companyName}
            companySlug={booking.companySlug}
            fromName={booking.fromName}
            toName={booking.toName}
            departureAt={booking.departureAt}
            seatNumber={s.seatNumber}
            passengerName={s.passengerName}
            ticketCode={s.ticketCode}
            priceXof={booking.priceXof}
            demo={siteConfig.demo}
          />
        ))}

        <p className="rounded-2xl bg-accent/20 p-4 text-sm font-medium text-deep print:hidden">
          Gardez cette page : l’adresse est personnelle et donne accès à vos billets. Ne la partagez qu’avec les
          personnes qui voyagent.
        </p>
      </Container>
    </>
  );
}