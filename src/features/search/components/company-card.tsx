import Link from "next/link";
import { CompanyMark } from "@/components/ui/company-mark";
import { formatXof } from "@/lib/format";

type Props = {
  href: string;
  name: string;
  slug: string;
  cities: number;
  departures: number;
  minPrice: number | null;
};

export function CompanyCard({ href, name, slug, cities, departures, minPrice }: Props) {
  return (
    <Link
      href={href}
      className="group flex h-full flex-col justify-between rounded-3xl border border-line bg-surface p-5 shadow-sm transition hover:-translate-y-1 hover:border-brand hover:shadow-xl"
    >
      <div className="flex items-center gap-4">
        <CompanyMark name={name} slug={slug} />
        <div className="min-w-0">
          <p className="truncate font-display text-xl font-extrabold">{name}</p>
          <p className="text-sm text-muted">
            {departures > 0
              ? `${cities} ville${cities > 1 ? "s" : ""} desservie${cities > 1 ? "s" : ""}`
              : "Aucun départ prévu"}
          </p>
        </div>
      </div>

      <div className="mt-6 flex items-end justify-between">
        <div>
          {minPrice !== null ? (
            <>
              <p className="text-xs text-muted">À partir de</p>
              <p className="text-lg font-extrabold text-brand">{formatXof(minPrice)}</p>
            </>
          ) : (
            <p className="text-sm text-muted">Bientôt disponible</p>
          )}
        </div>
        <span
          aria-hidden="true"
          className="grid size-10 place-items-center rounded-full bg-bg font-bold text-brand transition group-hover:bg-brand group-hover:text-brand-ink"
        >
          →
        </span>
      </div>
    </Link>
  );
}