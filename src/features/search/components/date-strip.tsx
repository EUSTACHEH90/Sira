import Link from "next/link";
import { addDays, MAX_DAYS_AHEAD, startOfUtcDay, toIsoDay } from "@/features/search/dates";
import { formatDayChip } from "@/lib/format";

type Props = { from: string; to: string; selected: Date; now: Date; company?: string };

export function DateStrip({ from, to, selected, now, company }: Props) {
  const today = startOfUtcDay(now);
  const last = addDays(today, MAX_DAYS_AHEAD);
  let start = addDays(selected, -3);
  if (start < today) start = today;
  const days = Array.from({ length: 7 }, (_, i) => addDays(start, i)).filter((d) => d <= last);

  return (
    <nav aria-label="Changer de jour">
      <ul className="flex gap-2 overflow-x-auto pb-1">
        {days.map((d) => {
          const iso = toIsoDay(d);
          const active = iso === toIsoDay(selected);
          const qs = new URLSearchParams({ from, to, date: iso, ...(company ? { company } : {}) });
          return (
            <li key={iso} className="shrink-0">
              <Link
                href={`/recherche?${qs.toString()}`}
                prefetch={false}
                aria-current={active ? "date" : undefined}
                className={`inline-flex min-h-11 items-center rounded-xl border px-4 text-sm font-semibold capitalize transition ${
                  active ? "border-brand bg-brand text-brand-ink" : "border-line bg-surface hover:border-brand"
                }`}
              >
                {formatDayChip(d)}
              </Link>
            </li>
          );
        })}
      </ul>
    </nav>
  );
}