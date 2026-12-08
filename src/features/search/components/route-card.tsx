import Link from "next/link";
import { formatXof } from "@/lib/format";

type Props = {
  href: string;
  from: string;
  to: string;
  minPrice: number | null;
  departures: number;
  companies?: number;
  cta?: string;
};

export function RouteCard({ href, from, to, minPrice, departures, companies, cta = "Voir les horaires" }: Props) {
  return (
    <Link
      href={href}
      className="group relative block overflow-hidden rounded-3xl border border-line bg-surface p-6 shadow-sm transition hover:-translate-y-1 hover:border-brand hover:shadow-xl"
    >
      <span aria-hidden="true" className="absolute inset-x-0 top-0 h-1.5 bg-gradient-to-r from-brand to-accent" />

      <div className="mt-1 flex items-center gap-3">
        <p className="min-w-0 font-display text-xl font-extrabold leading-tight">{from}</p>
        <span aria-hidden="true" className="flex min-w-6 flex-1 items-center">
          <span className="size-2.5 shrink-0 rounded-full border-2 border-brand" />
          <span className="h-0 flex-1 border-t-2 border-dashed border-line" />
          <span className="size-2.5 shrink-0 rounded-full bg-brand" />
        </span>
        <span className="sr-only"> vers </span>
        <p className="min-w-0 text-right font-display text-xl font-extrabold leading-tight">{to}</p>
      </div>

      <div className="mt-5 flex flex-wrap items-center gap-2 text-sm">
        {minPrice !== null && (
          <span className="rounded-full bg-accent px-3 py-1 font-bold text-deep">dès {formatXof(minPrice)}</span>
        )}
        <span className="rounded-full bg-bg px-3 py-1 font-medium text-muted">
          {departures} départ{departures > 1 ? "s" : ""}
        </span>
        {companies !== undefined && (
          <span className="rounded-full bg-bg px-3 py-1 font-medium text-muted">
            {companies} compagnie{companies > 1 ? "s" : ""}
          </span>
        )}
      </div>

      <p className="mt-5 inline-block font-bold text-brand transition group-hover:translate-x-1">{cta} →</p>
    </Link>
  );
}