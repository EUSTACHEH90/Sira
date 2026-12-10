"use client";

import { useActionState, useMemo, useState } from "react";
import { holdSeatsAction, type HoldState } from "@/features/booking/actions";
import { SeatMap } from "@/features/booking/components/seat-map";
import { HOLD_MINUTES,HONEYPOT_FIELD } from "@/lib/constants";
import { formatXof } from "@/lib/format";

type Props = {
  tripId: number;
  totalSeats: number;
  priceXof: number;
  initialTaken: number[];
  maxSeats: number;
};

const initialState: HoldState = {};
const input =
  "h-12 w-full rounded-xl border-2 bg-surface px-3 text-base font-medium transition focus:border-brand focus:outline-none";

function FieldError({ id, text }: { id: string; text?: string }) {
  if (!text) return null;
  return (
    <p id={id} role="alert" className="mt-1.5 text-sm font-medium text-danger">
      {text}
    </p>
  );
}

function LegendDot({ className, label }: { className: string; label: string }) {
  return (
    <li className="flex items-center gap-2">
      <span aria-hidden="true" className={`size-5 rounded-md border-2 ${className}`} />
      {label}
    </li>
  );
}

export function BookingForm({ tripId, totalSeats, priceXof, initialTaken, maxSeats }: Props) {
  const [state, formAction, pending] = useActionState(holdSeatsAction, initialState);
  const [selected, setSelected] = useState<number[]>([]);
  const [names, setNames] = useState<Record<number, string>>({});
  const [phone, setPhone] = useState("");
  const [email, setEmail] = useState("");

  const taken = useMemo(() => new Set([...initialTaken, ...(state.taken ?? [])]), [initialTaken, state.taken]);
  // Une place prise entre-temps par quelqu'un d'autre sort automatiquement de la sélection
  const chosen = useMemo(() => selected.filter((n) => !taken.has(n)), [selected, taken]);
  const errors = state.errors ?? {};
  const total = priceXof * chosen.length;

  function toggle(seat: number) {
    setSelected((current) =>
      current.includes(seat)
        ? current.filter((n) => n !== seat)
        : current.length >= maxSeats
          ? current
          : [...current, seat].sort((a, b) => a - b),
    );
  }

  return (
    <form action={formAction} noValidate className="grid gap-6 lg:grid-cols-[1fr_22rem] lg:items-start">
      <input type="hidden" name="tripId" value={tripId} />
      {chosen.map((n) => (
        <input key={n} type="hidden" name="seat" value={n} />
      ))}
      <div aria-hidden="true" className="absolute left-[-9999px] top-auto h-px w-px overflow-hidden">
        <label>
          Ne pas remplir
          <input
            type="text"
            name={HONEYPOT_FIELD}
            tabIndex={-1}
            autoComplete="off"
            data-lpignore="true"
            data-1p-ignore="true"
            data-form-type="other"
          />
        </label>
      </div>
      <div className="space-y-6">
        <section className="rounded-3xl border border-line bg-surface p-5 shadow-sm sm:p-7">
          <h2 className="font-display text-2xl font-extrabold tracking-tight">1. Choisissez vos places</h2>
          <p className="mt-1 text-muted">
            Jusqu’à {maxSeats} places par réservation. Touchez un siège pour le sélectionner.
          </p>

          <ul className="mt-5 flex flex-wrap gap-x-5 gap-y-2 text-sm font-medium">
            <LegendDot className="border-line bg-surface" label="Libre" />
            <LegendDot className="border-brand bg-brand" label="Votre choix" />
            <LegendDot className="border-transparent bg-line" label="Occupée" />
          </ul>

          <div className="mt-6">
            <SeatMap
              totalSeats={totalSeats}
              taken={taken}
              selected={chosen}
              maxReached={chosen.length >= maxSeats}
              onToggle={toggle}
            />
          </div>
        </section>

        {chosen.length > 0 && (
          <section className="rounded-3xl border border-line bg-surface p-5 shadow-sm sm:p-7">
            <h2 className="font-display text-2xl font-extrabold tracking-tight">2. Qui voyage ?</h2>
            <div className="mt-5 space-y-4">
              {chosen.map((n, i) => {
                const id = `passenger-${n}`;
                const error = errors.passengers?.[n];
                return (
                  <div key={n}>
                    <label htmlFor={id} className="mb-1.5 block text-sm font-bold">
                      Passager, place {n}
                    </label>
                    <input
                      id={id}
                      name={`passenger_${n}`}
                      value={names[n] ?? ""}
                      onChange={(e) => setNames((cur) => ({ ...cur, [n]: e.target.value }))}
                      autoComplete={i === 0 ? "name" : "off"}
                      maxLength={80}
                      placeholder="Nom et prénom"
                      aria-invalid={Boolean(error)}
                      aria-describedby={error ? `${id}-error` : undefined}
                      className={`${input} ${error ? "border-danger" : "border-line"}`}
                    />
                    <FieldError id={`${id}-error`} text={error} />
                  </div>
                );
              })}
            </div>
          </section>
        )}

        {chosen.length > 0 && (
          <section className="rounded-3xl border border-line bg-surface p-5 shadow-sm sm:p-7">
            <h2 className="font-display text-2xl font-extrabold tracking-tight">3. Vos coordonnées</h2>
            <div className="mt-5 grid gap-4 sm:grid-cols-2">
              <div>
                <label htmlFor="phone" className="mb-1.5 block text-sm font-bold">
                  Téléphone
                </label>
                <input
                  id="phone"
                  name="phone"
                  type="tel"
                  inputMode="tel"
                  autoComplete="tel"
                  value={phone}
                  onChange={(e) => setPhone(e.target.value)}
                  placeholder="70 12 34 56"
                  aria-invalid={Boolean(errors.phone)}
                  aria-describedby={errors.phone ? "phone-error" : "phone-hint"}
                  className={`${input} ${errors.phone ? "border-danger" : "border-line"}`}
                />
                {errors.phone ? (
                  <FieldError id="phone-error" text={errors.phone} />
                ) : (
                  <p id="phone-hint" className="mt-1.5 text-sm text-muted">
                    Numéro burkinabè, 8 chiffres.
                  </p>
                )}
              </div>
              <div>
                <label htmlFor="email" className="mb-1.5 block text-sm font-bold">
                  E-mail <span className="font-normal text-muted">(facultatif)</span>
                </label>
                <input
                  id="email"
                  name="email"
                  type="email"
                  autoComplete="email"
                  value={email}
                  onChange={(e) => setEmail(e.target.value)}
                  placeholder="vous@exemple.com"
                  aria-invalid={Boolean(errors.email)}
                  aria-describedby={errors.email ? "email-error" : undefined}
                  className={`${input} ${errors.email ? "border-danger" : "border-line"}`}
                />
                <FieldError id="email-error" text={errors.email} />
              </div>
            </div>
          </section>
        )}
      </div>

      <aside className="rounded-3xl border border-line bg-surface p-5 shadow-sm sm:p-7 lg:sticky lg:top-24">
        <h2 className="font-display text-2xl font-extrabold tracking-tight">Récapitulatif</h2>
        <dl className="mt-4 space-y-3 text-sm">
          <div className="flex justify-between gap-3">
            <dt className="text-muted">Places</dt>
            <dd className="text-right font-bold">{chosen.length > 0 ? chosen.join(", ") : "Aucune"}</dd>
          </div>
          <div className="flex justify-between gap-3">
            <dt className="text-muted">Prix par place</dt>
            <dd className="font-bold">{formatXof(priceXof)}</dd>
          </div>
        </dl>
        <div className="mt-4 flex items-end justify-between border-t-2 border-dashed border-line pt-4">
          <span className="font-bold">Total</span>
          <span className="text-2xl font-extrabold text-brand" aria-live="polite">
            {formatXof(total)}
          </span>
        </div>

        {errors.form && (
          <p role="alert" className="mt-4 rounded-xl bg-danger/10 p-3 text-sm font-medium text-danger">
            {errors.form}
          </p>
        )}

        <button
          type="submit"
          disabled={pending || chosen.length === 0}
          aria-busy={pending}
          className="mt-5 inline-flex min-h-12 w-full items-center justify-center rounded-xl bg-brand px-6 font-bold text-brand-ink shadow-md transition hover:bg-brand/90 disabled:cursor-not-allowed disabled:opacity-50"
        >
          {pending ? "Réservation en cours…" : "Continuer vers le paiement"}
        </button>
        <p className="mt-3 text-xs text-muted">
          Vos places sont bloquées {HOLD_MINUTES} minutes pour vous laisser le temps de payer. Aucun paiement n’est
          demandé avant l’étape suivante.
        </p>
      </aside>
    </form>
  );
}