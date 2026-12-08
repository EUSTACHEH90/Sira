import type { Metadata } from "next";
import { Container } from "@/components/ui/container";
import { DateStrip } from "@/features/search/components/date-strip";
import { SearchForm } from "@/features/search/components/search-form";
import { TripResults } from "@/features/search/components/trip-results";
import { addDays, isBookableDay, MAX_DAYS_AHEAD, parseIsoDay } from "@/features/search/dates";
import { toTripItem } from "@/features/search/mappers";
import { getCities, getNextDepartureAfter, searchTrips } from "@/features/search/queries";
import { first, searchParamsSchema } from "@/features/search/schema";
import { formatDate } from "@/lib/format";
import { SLUG_RE } from "@/lib/slug";

export const metadata: Metadata = {
  title: "Résultats de recherche",
  // Résultats de recherche : utiles aux visiteurs, sans intérêt pour Google
  robots: { index: false, follow: true },
};

type Props = { searchParams: Promise<Record<string, string | string[] | undefined>> };

function Notice({ title, text }: { title: string; text: string }) {
  return (
    <div role="alert" className="mt-8 rounded-2xl border border-line bg-surface p-8 text-center">
      <p className="text-lg font-bold">{title}</p>
      <p className="mt-2 text-muted">{text}</p>
    </div>
  );
}

export default async function SearchPage({ searchParams }: Props) {
  const sp = await searchParams;
  const now = new Date();
  const cities = await getCities();

  const raw = { from: first(sp.from), to: first(sp.to), date: first(sp.date) };
  const parsed = searchParamsSchema.safeParse(raw);
  const companyParam = first(sp.company);
  const companySlug = companyParam && SLUG_RE.test(companyParam) ? companyParam : undefined;

  const body = await (async () => {
    // On n'affiche jamais les paramètres bruts : uniquement des noms issus de la base.
    if (!parsed.success) {
      return <Notice title="Recherche incomplète" text="Choisissez un départ, une arrivée et une date." />;
    }
    const { from, to, date } = parsed.data;
    const fromCity = cities.find((c) => c.slug === from);
    const toCity = cities.find((c) => c.slug === to);
    const day = parseIsoDay(date)!;

    if (!fromCity || !toCity) {
      return <Notice title="Ville inconnue" text="Cette ville n’existe pas dans notre réseau." />;
    }
    if (!isBookableDay(day, now)) {
      return (
        <Notice
          title="Date non disponible"
          text={`Choisissez une date entre aujourd’hui et dans ${MAX_DAYS_AHEAD} jours.`}
        />
      );
    }

    const rows = await searchTrips({
      fromId: fromCity.id,
      toId: toCity.id,
      start: day,
      end: addDays(day, 1),
      now,
    });
    const items = rows.map(toTripItem);
    const next = items.length === 0 ? await getNextDepartureAfter(fromCity.id, toCity.id, addDays(day, 1)) : null;

    return (
      <>
        <h1 className="mt-8 text-3xl font-extrabold tracking-tight">
          {fromCity.name} <span aria-hidden="true">→</span>
          <span className="sr-only"> vers </span> {toCity.name}
        </h1>
        <p className="mt-1 capitalize text-muted">{formatDate(day)}</p>

        <div className="mt-6">
          <DateStrip from={from} to={to} selected={day} now={now} company={companySlug} />
        </div>

        <div className="mt-6">
          {items.length > 0 ? (
            <TripResults trips={items} initialCompany={companySlug} />
          ) : (
            <div className="rounded-2xl border border-line bg-surface p-8 text-center">
              <p className="text-lg font-bold">Aucun départ ce jour-là</p>
              <p className="mt-2 text-muted">
                {next
                  ? `Prochain départ le ${formatDate(next)}. Utilisez la bande de jours ci-dessus pour changer de date.`
                  : "Aucun départ n’est programmé sur ce trajet pour le moment."}
              </p>
            </div>
          )}
        </div>
      </>
    );
  })();

  return (
    <Container className="py-8">
      <SearchForm
        cities={cities}
        initial={parsed.success ? parsed.data : undefined}
        key={parsed.success ? `${parsed.data.from}-${parsed.data.to}-${parsed.data.date}` : "empty"}
      />
      {body}
    </Container>
  );
}