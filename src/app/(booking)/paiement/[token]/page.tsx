import type { Metadata } from "next";
import Link from "next/link";
import { notFound, redirect } from "next/navigation";
import { connection } from "next/server";
import { Container } from "@/components/ui/container";
import { cancelHoldAction } from "@/features/booking/actions";
import { HoldTimer } from "@/features/booking/components/hold-timer";
import { TripSummary } from "@/features/booking/components/trip-summary";
import { getBookingByToken, getInitiatedPayment } from "@/features/booking/queries";
import { ConfirmPaymentForm } from "@/features/payments/components/confirm-payment-form";
import { PaymentForm } from "@/features/payments/components/payment-form";
import { getOperator } from "@/features/payments/operators";
import { first } from "@/features/search/schema";
import { env } from "@/lib/env";
import { formatXof } from "@/lib/format";
import { TOKEN_RE } from "@/lib/tokens";

export const metadata: Metadata = {
  title: "Paiement",
  robots: { index: false, follow: false },
  referrer: "no-referrer", // le jeton est dans l'adresse : on ne la transmet à personne
};

type Props = {
  params: Promise<{ token: string }>;
  searchParams: Promise<Record<string, string | string[] | undefined>>;
};

/** 70123456 devient « 70 12 34 56 » pour le champ de saisie. */
function localPhone(e164: string) {
  return e164.replace(/^\+226/, "").replace(/(\d{2})(?=\d)/g, "$1 ");
}

export default async function PaymentPage({ params, searchParams }: Props) {
  await connection();
  const { token } = await params;
  if (!TOKEN_RE.test(token)) notFound();

  const booking = await getBookingByToken(token);
  if (!booking) notFound();
  if (booking.status === "paid") redirect(`/billet/${token}`);

  const now = new Date();
  const expired = booking.status !== "pending" || booking.expiresAt <= now || booking.seats.length === 0;

  if (expired) {
    return (
      <Container className="py-20">
        <div role="alert" className="mx-auto max-w-lg rounded-3xl border border-line bg-surface p-8 text-center shadow-sm">
          <p className="text-xl font-bold">
            {booking.status === "cancelled" ? "Réservation annulée" : "Votre réservation a expiré"}
          </p>
          <p className="mt-2 text-muted">
            Les places ont été libérées. Vous pouvez choisir de nouvelles places pour ce départ.
          </p>
          <Link
            href={`/reservation/${booking.tripId}`}
            className="mt-6 inline-flex min-h-12 items-center rounded-xl bg-brand px-6 font-bold text-brand-ink"
          >
            Choisir de nouvelles places
          </Link>
        </div>
      </Container>
    );
  }

  const sp = await searchParams;
  const waiting = first(sp.etape) === "attente" ? await getInitiatedPayment(booking.id) : null;
  const operator = waiting ? getOperator(waiting.provider.split(":")[1] ?? "") : null;
  const total = booking.priceXof * booking.seats.length;
  const simulation = env.PAYMENT_PROVIDER === "simulation";

  return (
    <>
      <section className="hero-bg text-white">
        <Container className="pb-24 pt-8">
          <h1 className="font-display text-3xl font-extrabold tracking-tight sm:text-4xl">Finalisez votre paiement</h1>
          <div className="mt-4">
            <HoldTimer expiresAt={booking.expiresAt.toISOString()} />
          </div>
        </Container>
      </section>

      <Container className="relative z-10 -mt-14 pb-12">
        <div className="grid gap-6 lg:grid-cols-[1fr_24rem] lg:items-start">
          <section className="rounded-3xl border border-line bg-surface p-5 shadow-sm sm:p-7">
            <TripSummary
              companyName={booking.companyName}
              companySlug={booking.companySlug}
              fromName={booking.fromName}
              toName={booking.toName}
              departureAt={booking.departureAt}
            />
            <h2 className="mt-6 text-sm font-bold text-muted">Passagers</h2>
            <ul className="mt-2 divide-y divide-line">
              {booking.seats.map((s) => (
                <li key={s.seatNumber} className="flex items-center justify-between gap-3 py-3">
                  <span className="font-bold">{s.passengerName}</span>
                  <span className="rounded-full bg-brand/10 px-3 py-1 text-sm font-bold text-brand">
                    Place {s.seatNumber}
                  </span>
                </li>
              ))}
            </ul>
            <div className="mt-4 flex items-end justify-between border-t-2 border-dashed border-line pt-4">
              <span className="font-bold">
                Total ({booking.seats.length} place{booking.seats.length > 1 ? "s" : ""})
              </span>
              <span className="text-2xl font-extrabold text-brand">{formatXof(total)}</span>
            </div>
            <form action={cancelHoldAction} className="mt-6">
              <input type="hidden" name="token" value={token} />
              <button type="submit" className="text-sm font-bold text-muted underline hover:text-danger">
                Annuler et choisir d’autres places
              </button>
            </form>
          </section>

          <section className="rounded-3xl border border-line bg-surface p-5 shadow-sm sm:p-7">
            <h2 className="font-display text-2xl font-extrabold tracking-tight">Paiement Mobile Money</h2>

            {!simulation ? (
              <p className="mt-4 rounded-xl bg-accent/20 p-4 text-sm font-medium text-deep">
                Le paiement en ligne n’est pas encore ouvert. Revenez bientôt.
              </p>
            ) : waiting ? (
              <div className="mt-4">
                <p className="font-bold">
                  Demande envoyée{operator ? ` à ${operator.name}` : ""}.
                </p>
                <p className="mt-2 text-muted">
                  Sur votre téléphone, validez le paiement de {formatXof(waiting.amountXof)} avec votre code secret.
                  Vous recevrez ensuite votre billet.
                </p>
                <p className="mt-4 rounded-xl bg-accent/20 p-4 text-sm font-medium text-deep">
                  Mode démonstration : aucun argent n’est prélevé. Utilisez le bouton ci-dessous pour simuler la
                  validation sur le téléphone.
                </p>
                <ConfirmPaymentForm token={token} />
                <Link
                  href={`/paiement/${token}`}
                  className="mt-4 inline-block text-sm font-bold text-muted underline hover:text-ink"
                >
                  Modifier l’opérateur ou le numéro
                </Link>
              </div>
            ) : (
              <div className="mt-4">
                <PaymentForm token={token} defaultPhone={localPhone(booking.contactPhone)} totalLabel={formatXof(total)} />
                <p className="mt-4 text-xs text-muted">
                  Mode démonstration : aucun argent n’est prélevé. Vos informations de paiement ne sont jamais
                  enregistrées.
                </p>
              </div>
            )}
          </section>
        </div>
      </Container>
    </>
  );
}