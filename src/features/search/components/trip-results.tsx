"use client";

import Link from "next/link";
import { useMemo, useState } from "react";
import type { ReactNode } from "react";
import { companyColor, initials } from "@/lib/company";
import { formatXof } from "@/lib/format";
import type { TripItem } from "@/features/search/types";

type Period = "all" | "morning" | "afternoon" | "evening";
type Sort = "time" | "price";

const PERIODS: { value: Period; label: string; test: (hour: number) => boolean }[] = [
  { value: "all", label: "Toute la journée", test: () => true },
  { value: "morning", label: "Matin", test: (h) => h < 12 },
  { value: "afternoon", label: "Après-midi", test: (h) => h >= 12 && h < 18 },
  { value: "evening", label: "Soir", test: (h) => h >= 18 },
];

function Chip({ active, onClick, children }: { active: boolean; onClick: () => void; children: ReactNode }) {
  return (
    <button
      type="button"
      onClick={onClick}
      aria-pressed={active}
      className={`min-h-9 rounded-full border-2 px-4 text-sm font-semibold transition ${
        active ? "border-brand bg-brand text-brand-ink" : "border-line bg-surface hover:border-brand"
      }`}
    >
      {children}
    </button>
  );
}

function SeatsBadge({ seatsLeft }: { seatsLeft: number }) {
  const tone =
    seatsLeft === 0 ? "bg-muted" : seatsLeft <= 5 ? "bg-danger" : "bg-brand";
  const text =
    seatsLeft === 0
      ? "Complet"
      : seatsLeft <= 5
        ? `Plus que ${seatsLeft} place${seatsLeft > 1 ? "s" : ""}`
        : `${seatsLeft} places disponibles`;
  return (
    <span className="inline-flex items-center gap-2 text-sm font-medium">
      <span aria-hidden="true" className={`size-2 rounded-full ${tone}`} />
      <span className={seatsLeft > 0 && seatsLeft <= 5 ? "font-bold text-danger" : "text-muted"}>{text}</span>
    </span>
  );
}

export function TripResults({ trips, initialCompany }: { trips: TripItem[]; initialCompany?: string }) {
  const [company, setCompany] = useState<string | null>(
    initialCompany && trips.some((t) => t.companySlug === initialCompany) ? initialCompany : null,
  );
  const [period, setPeriod] = useState<Period>("all");
  const [sort, setSort] = useState<Sort>("time");

  const companies = useMemo(() => {
    const map = new Map<string, string>();
    for (const t of trips) map.set(t.companySlug, t.companyName);
    return [...map].map(([slug, name]) => ({ slug, name }));
  }, [trips]);

  const visible = useMemo(() => {
    const test = PERIODS.find((p) => p.value === period)!.test;
    const list = trips.filter((t) => (!company || t.companySlug === company) && test(t.hour));
    return sort === "price"
      ? [...list].sort((a, b) => a.priceXof - b.priceXof || a.iso.localeCompare(b.iso))
      : list;
  }, [trips, company, period, sort]);

  const cheapest = visible.length ? Math.min(...visible.map((t) => t.priceXof)) : null;
  const filtered = company !== null || period !== "all";

  function reset() {
    setCompany(null);
    setPeriod("all");
  }

  return (
    <div>
      <div className="space-y-3 rounded-2xl border border-line bg-surface p-4">
        <fieldset>
          <legend className="sr-only">Filtrer par compagnie</legend>
          <div className="flex flex-wrap gap-2">
            <Chip active={company === null} onClick={() => setCompany(null)}>
              Toutes les compagnies
            </Chip>
            {companies.map((c) => (
              <Chip key={c.slug} active={company === c.slug} onClick={() => setCompany(c.slug)}>
                {c.name}
              </Chip>
            ))}
          </div>
        </fieldset>

        <fieldset>
          <legend className="sr-only">Filtrer par moment de la journée</legend>
          <div className="flex flex-wrap gap-2">
            {PERIODS.map((p) => (
              <Chip key={p.value} active={period === p.value} onClick={() => setPeriod(p.value)}>
                {p.label}
              </Chip>
            ))}
          </div>
        </fieldset>

        <div className="flex items-center justify-between gap-3 border-t border-line pt-3">
          <p role="status" aria-live="polite" className="text-sm font-semibold">
            {visible.length} départ{visible.length > 1 ? "s" : ""}
          </p>
          <label className="flex items-center gap-2 text-sm">
            <span className="font-semibold">Trier par</span>
            <select
              value={sort}
              onChange={(e) => setSort(e.target.value as Sort)}
              className="h-10 rounded-lg border-2 border-line bg-surface px-2 font-medium"
            >
              <option value="time">Heure de départ</option>
              <option value="price">Prix croissant</option>
            </select>
          </label>
        </div>
      </div>

      {visible.length === 0 ? (
        <div className="mt-6 rounded-2xl border border-line bg-surface p-8 text-center">
          <p className="font-bold">Aucun départ ne correspond à ces filtres.</p>
          {filtered && (
            <button
              type="button"
              onClick={reset}
              className="mt-4 min-h-11 rounded-xl border-2 border-line px-5 font-semibold transition hover:border-brand"
            >
              Réinitialiser les filtres
            </button>
          )}
        </div>
      ) : (
        <ul className="mt-6 space-y-4">
          {visible.map((t) => (
            <li
              key={t.id}
              className="relative flex flex-col overflow-hidden rounded-2xl border border-line bg-surface shadow-sm transition hover:shadow-md sm:flex-row"
            >
              <div className="flex flex-1 items-center gap-5 p-5">
                <span
                  aria-hidden="true"
                  className="grid size-12 shrink-0 place-items-center rounded-xl text-sm font-extrabold text-white"
                  style={{ backgroundColor: companyColor(t.companySlug) }}
                >
                  {initials(t.companyName)}
                </span>
                <div className="min-w-0">
                  <p className="font-bold">{t.companyName}</p>
                  <p className="mt-1 text-4xl font-extrabold leading-none tracking-tight tabular-nums">{t.time}</p>
                  <div className="mt-2">
                    <SeatsBadge seatsLeft={t.seatsLeft} />
                  </div>
                </div>
              </div>

              <div className="relative flex items-center justify-between gap-4 border-t-2 border-dashed border-line bg-bg/60 p-5 sm:w-64 sm:flex-col sm:items-stretch sm:justify-center sm:border-l-2 sm:border-t-0">
                <span aria-hidden="true" className="absolute -left-3 -top-3 hidden size-6 rounded-full border border-line bg-bg sm:block" />
                <span aria-hidden="true" className="absolute -bottom-3 -left-3 hidden size-6 rounded-full border border-line bg-bg sm:block" />
                <div className="sm:text-center">
                  <p className="text-2xl font-extrabold text-brand">{formatXof(t.priceXof)}</p>
                  <p className="text-xs text-muted">par personne</p>
                  {t.priceXof === cheapest && visible.length > 1 && (
                    <p className="mt-1 inline-block rounded-full bg-accent/25 px-2 py-0.5 text-xs font-bold text-deep">
                      Le moins cher
                    </p>
                  )}
                </div>
                {t.seatsLeft === 0 ? (
                  <span aria-disabled="true" className="inline-flex min-h-12 items-center justify-center rounded-xl bg-line px-6 font-bold text-muted">
                    Complet
                  </span>
                ) : (
                  <Link
                    href={`/reservation/${t.id}`}
                    prefetch={false}
                    className="inline-flex min-h-12 items-center justify-center rounded-xl bg-brand px-6 font-bold text-brand-ink shadow-sm transition hover:bg-brand/90"
                  >
                    Choisir
                  </Link>
                )}
              </div>
            </li>
          ))}
        </ul>
      )}
    </div>
  );
}