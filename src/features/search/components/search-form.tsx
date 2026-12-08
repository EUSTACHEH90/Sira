"use client";

import { useRouter } from "next/navigation";
import { useId, useRef, useState, useSyncExternalStore, useTransition } from "react";
import type { FormEvent, ReactNode } from "react";
import { addDays, MAX_DAYS_AHEAD, parseIsoDay, toIsoDay } from "@/features/search/dates";

type City = { slug: string; name: string };
type Props = { cities: City[]; initial?: { from?: string; to?: string; date?: string } };
type Errors = { from?: string; to?: string; date?: string };

// « Aujourd'hui » n'existe que dans le navigateur (le serveur renvoie une chaîne vide).
const subscribe = () => () => {};
const getToday = () => toIsoDay(new Date());
const getServerToday = () => "";

const control =
  "h-12 w-full rounded-xl border-2 bg-surface pl-10 pr-3 text-base font-semibold transition focus:border-brand focus:outline-none";

const pin = (
  <svg viewBox="0 0 24 24" className="size-5" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
    <path d="M12 21s7-6.2 7-11a7 7 0 1 0-14 0c0 4.8 7 11 7 11z" />
    <circle cx="12" cy="10" r="2.5" />
  </svg>
);
const calendar = (
  <svg viewBox="0 0 24 24" className="size-5" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
    <rect x="3" y="5" width="18" height="16" rx="2" />
    <path d="M3 10h18M8 3v4M16 3v4" />
  </svg>
);

function Field({
  id,
  label,
  icon,
  error,
  children,
}: {
  id: string;
  label: string;
  icon: ReactNode;
  error?: string;
  children: ReactNode;
}) {
  return (
    <div>
      <label htmlFor={id} className="mb-1.5 block text-sm font-bold">
        {label}
      </label>
      <div className="relative">
        <span className="pointer-events-none absolute left-3 top-1/2 -translate-y-1/2 text-brand">{icon}</span>
        {children}
      </div>
      {error && (
        <p id={`${id}-error`} role="alert" className="mt-1.5 text-sm font-medium text-danger">
          {error}
        </p>
      )}
    </div>
  );
}

export function SearchForm({ cities, initial }: Props) {
  const router = useRouter();
  const uid = useId();
  const [pending, startTransition] = useTransition();
  const today = useSyncExternalStore(subscribe, getToday, getServerToday);

  const [from, setFrom] = useState(initial?.from ?? "");
  const [to, setTo] = useState(initial?.to ?? "");
  const [picked, setPicked] = useState(initial?.date ?? "");
  const [errors, setErrors] = useState<Errors>({});

  const fromRef = useRef<HTMLSelectElement>(null);
  const toRef = useRef<HTMLSelectElement>(null);
  const dateRef = useRef<HTMLInputElement>(null);

  const date = picked || today;
  const todayDate = today ? parseIsoDay(today) : null;
  const max = todayDate ? toIsoDay(addDays(todayDate, MAX_DAYS_AHEAD)) : undefined;
  const chips = todayDate
    ? [
        { label: "Aujourd’hui", value: today },
        { label: "Demain", value: toIsoDay(addDays(todayDate, 1)) },
        { label: "Après-demain", value: toIsoDay(addDays(todayDate, 2)) },
      ]
    : [];

  const ids = { from: `${uid}-from`, to: `${uid}-to`, date: `${uid}-date` };

  function validate(): Errors {
    const next: Errors = {};
    if (!from) next.from = "Choisissez une ville de départ.";
    if (!to) next.to = "Choisissez une ville d’arrivée.";
    else if (from && from === to) next.to = "Le départ et l’arrivée doivent être différents.";
    if (!date) next.date = "Choisissez une date.";
    else if (today && date < today) next.date = "Cette date est passée.";
    else if (max && date > max) next.date = `Réservation possible jusqu’à ${MAX_DAYS_AHEAD} jours à l’avance.`;
    return next;
  }

  function onSubmit(e: FormEvent<HTMLFormElement>) {
    e.preventDefault();
    const next = validate();
    setErrors(next);
    if (next.from) return fromRef.current?.focus();
    if (next.to) return toRef.current?.focus();
    if (next.date) return dateRef.current?.focus();
    const qs = new URLSearchParams({ from, to, date });
    startTransition(() => router.push(`/recherche?${qs.toString()}`));
  }

  function swap() {
    setFrom(to);
    setTo(from);
    setErrors({});
  }

  const border = (e?: string) => (e ? "border-danger" : "border-line");

  return (
    <form
      action="/recherche"
      method="get"
      onSubmit={onSubmit}
      noValidate
      aria-label="Rechercher un départ"
      className="rounded-3xl bg-surface p-5 shadow-xl ring-1 ring-black/5 sm:p-7"
    >
      <div className="grid gap-4 md:grid-cols-[1fr_auto_1fr_13rem_auto] md:items-start">
        <Field id={ids.from} label="Départ" icon={pin} error={errors.from}>
          <select
            ref={fromRef}
            id={ids.from}
            name="from"
            value={from}
            onChange={(e) => setFrom(e.target.value)}
            aria-invalid={Boolean(errors.from)}
            aria-describedby={errors.from ? `${ids.from}-error` : undefined}
            className={`${control} ${border(errors.from)}`}
          >
            <option value="">Choisir une ville</option>
            {cities.map((c) => (
              <option key={c.slug} value={c.slug} disabled={c.slug === to}>
                {c.name}
              </option>
            ))}
          </select>
        </Field>

        <button
          type="button"
          onClick={swap}
          aria-label="Inverser le départ et l’arrivée"
          className="mt-0 grid size-12 place-items-center justify-self-center rounded-full border-2 border-line text-brand transition hover:border-brand hover:bg-brand hover:text-brand-ink md:mt-7"
        >
          <svg viewBox="0 0 24 24" aria-hidden="true" className="size-5 rotate-90 md:rotate-0" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
            <path d="M7 8h13M16 4l4 4-4 4M17 16H4M8 12l-4 4 4 4" />
          </svg>
        </button>

        <Field id={ids.to} label="Arrivée" icon={pin} error={errors.to}>
          <select
            ref={toRef}
            id={ids.to}
            name="to"
            value={to}
            onChange={(e) => setTo(e.target.value)}
            aria-invalid={Boolean(errors.to)}
            aria-describedby={errors.to ? `${ids.to}-error` : undefined}
            className={`${control} ${border(errors.to)}`}
          >
            <option value="">Choisir une ville</option>
            {cities.map((c) => (
              <option key={c.slug} value={c.slug} disabled={c.slug === from}>
                {c.name}
              </option>
            ))}
          </select>
        </Field>

        <Field id={ids.date} label="Date" icon={calendar} error={errors.date}>
          <input
            ref={dateRef}
            id={ids.date}
            name="date"
            type="date"
            value={date}
            min={today || undefined}
            max={max}
            onChange={(e) => setPicked(e.target.value)}
            aria-invalid={Boolean(errors.date)}
            aria-describedby={errors.date ? `${ids.date}-error` : undefined}
            className={`${control} ${border(errors.date)}`}
          />
        </Field>

        <button
          type="submit"
          disabled={pending}
          aria-busy={pending}
          className="mt-0 inline-flex min-h-12 items-center justify-center gap-2 rounded-xl bg-brand px-7 font-bold text-brand-ink shadow-md transition hover:bg-brand/90 disabled:opacity-60 md:mt-7"
        >
          <svg viewBox="0 0 24 24" aria-hidden="true" className="size-5" fill="none" stroke="currentColor" strokeWidth="2.5" strokeLinecap="round">
            <circle cx="11" cy="11" r="7" />
            <path d="m20 20-3.5-3.5" />
          </svg>
          {pending ? "Recherche…" : "Rechercher"}
        </button>
      </div>

      {chips.length > 0 && (
        <div className="mt-5 flex flex-wrap items-center gap-2" role="group" aria-label="Raccourcis de date">
          {chips.map((c) => (
            <button
              key={c.value}
              type="button"
              onClick={() => setPicked(c.value)}
              aria-pressed={date === c.value}
              className={`min-h-9 rounded-full border-2 px-4 text-sm font-semibold transition ${
                date === c.value
                  ? "border-brand bg-brand text-brand-ink"
                  : "border-line hover:border-brand"
              }`}
            >
              {c.label}
            </button>
          ))}
        </div>
      )}
    </form>
  );
}