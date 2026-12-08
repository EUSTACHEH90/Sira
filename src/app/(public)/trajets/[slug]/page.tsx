import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import { connection } from "next/server";
import { cache } from "react";
import { Container } from "@/components/ui/container";
import { SearchForm } from "@/features/search/components/search-form";
import { addDays, parseRouteSlug, toIsoDay } from "@/features/search/dates";
import { getCities, getRouteSummary, searchTrips } from "@/features/search/queries";
import { formatDate, formatTime, formatXof } from "@/lib/format";
import { siteConfig, siteUrl } from "@/lib/site";
import { SLUG_RE } from "@/lib/slug";

type Props = { params: Promise<{ slug: string }> };

// Résolution partagée entre les métadonnées et la page : une seule requête par visite
const resolveRoute = cache(async (slug: string) => {
  const parsed = parseRouteSlug(slug);
  if (!parsed || !SLUG_RE.test(parsed.from) || !SLUG_RE.test(parsed.to) || parsed.from === parsed.to) {
    return null;
  }
  const cities = await getCities();
  const from = cities.find((c) => c.slug === parsed.from);
  const to = cities.find((c) => c.slug === parsed.to);
  return from && to ? { from, to, cities } : null;
});

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  await connection();
  const { slug } = await params;
  const route = await resolveRoute(slug);
  if (!route) return {};

  const now = new Date();
  const summary = await getRouteSummary(route.from.id, route.to.id, now, addDays(now, 30));
  const price = summary.minPrice !== null ? ` à partir de ${formatXof(summary.minPrice)}` : "";
  const demo = siteConfig.demo ? " Données de démonstration." : "";

  return {
    title: `Car ${route.from.name} – ${route.to.name} : horaires et prix`,
    description: `Départs en car de ${route.from.name} à ${route.to.name}${price}. Comparez les horaires, choisissez votre place et réservez en ligne.${demo}`,
    alternates: { canonical: `/trajets/${slug}` },
  };
}

export default async function RoutePage({ params }: Props) {
  await connection();
  const { slug } = await params;
  const route = await resolveRoute(slug);
  if (!route) notFound();

  const now = new Date();
  const until = addDays(now, 30);
  const [summary, upcoming] = await Promise.all([
    getRouteSummary(route.from.id, route.to.id, now, until),
    searchTrips({ fromId: route.from.id, toId: route.to.id, start: now, end: until, now, limit: 8 }),
  ]);

  const jsonLd = {
    "@context": "https://schema.org",
    "@type": "BreadcrumbList",
    itemListElement: [
      { "@type": "ListItem", position: 1, name: "Accueil", item: siteUrl },
      { "@type": "ListItem", position: 2, name: "Trajets", item: `${siteUrl}/trajets` },
      { "@type": "ListItem", position: 3, name: `${route.from.name} – ${route.to.name}` },
    ],
  };

    return (
    <>
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{ __html: JSON.stringify(jsonLd).replace(/</g, "\\u003c") }}
      />

      <section className="hero-bg text-white">
        <Container className="pb-24 pt-8">
          <nav aria-label="Fil d’Ariane" className="text-sm text-white/70">
            <Link href="/" className="hover:text-white">Accueil</Link> /{" "}
            <Link href="/trajets" className="hover:text-white">Trajets</Link>
          </nav>
          <h1 className="mt-4 font-display text-3xl font-extrabold tracking-tight sm:text-5xl">
            Car {route.from.name} <span aria-hidden="true" className="text-accent">→</span>
            <span className="sr-only"> vers </span> {route.to.name}
          </h1>
          <dl className="mt-6 flex flex-wrap gap-3">
            <div className="rounded-2xl bg-white/10 px-5 py-3 ring-1 ring-white/15">
              <dt className="text-xs text-white/70">Prix à partir de</dt>
              <dd className="text-xl font-extrabold">
                {summary.minPrice !== null ? formatXof(summary.minPrice) : "–"}
              </dd>
            </div>
            <div className="rounded-2xl bg-white/10 px-5 py-3 ring-1 ring-white/15">
              <dt className="text-xs text-white/70">Départs sur 30 jours</dt>
              <dd className="text-xl font-extrabold">{summary.departures}</dd>
            </div>
            <div className="rounded-2xl bg-white/10 px-5 py-3 ring-1 ring-white/15">
              <dt className="text-xs text-white/70">Compagnies</dt>
              <dd className="text-xl font-extrabold">{summary.companies}</dd>
            </div>
          </dl>
        </Container>
      </section>

      <Container className="relative z-10 -mt-14 pb-8">
        <SearchForm cities={route.cities} initial={{ from: route.from.slug, to: route.to.slug }} key={slug} />

        <h2 className="mt-12 font-display text-2xl font-extrabold tracking-tight">Prochains départs</h2>
        {upcoming.length === 0 ? (
          <p className="mt-4 text-muted">Aucun départ n’est programmé sur ce trajet pour le moment.</p>
        ) : (
          <ul className="mt-4 space-y-3">
            {upcoming.map((t) => {
              const qs = new URLSearchParams({
                from: route.from.slug,
                to: route.to.slug,
                date: toIsoDay(t.departureAt),
              });
              return (
                <li key={t.id}>
                  <Link
                    href={`/recherche?${qs.toString()}`}
                    prefetch={false}
                    className="flex flex-wrap items-center justify-between gap-3 rounded-2xl border border-line bg-surface p-4 transition hover:border-brand hover:shadow-md"
                  >
                    <span>
                      <span className="block font-bold capitalize">
                        {formatDate(t.departureAt)} à {formatTime(t.departureAt)}
                      </span>
                      <span className="text-sm text-muted">{t.companyName}</span>
                    </span>
                    <span className="text-lg font-extrabold text-brand">{formatXof(t.priceXof)}</span>
                  </Link>
                </li>
              );
            })}
          </ul>
        )}

        {siteConfig.demo && (
          <p className="mt-10 text-sm text-muted">Horaires, prix et compagnies de démonstration.</p>
        )}
      </Container>
    </>
  );
}