import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import { connection } from "next/server";
import { cache } from "react";
import { CompanyMark } from "@/components/ui/company-mark";
import { Container } from "@/components/ui/container";
import { RouteCard } from "@/features/search/components/route-card";
import { toIsoDay } from "@/features/search/dates";
import { getCompanyBySlug, getCompanyRoutes } from "@/features/search/queries";
import { formatXof } from "@/lib/format";
import { siteConfig, siteUrl } from "@/lib/site";
import { SLUG_RE } from "@/lib/slug";

type Props = { params: Promise<{ slug: string }> };

const resolveCompany = cache(async (slug: string) => {
  if (!SLUG_RE.test(slug)) return null;
  return getCompanyBySlug(slug);
});

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const { slug } = await params;
  const company = await resolveCompany(slug);
  if (!company) return {};
  const demo = siteConfig.demo ? " Données de démonstration, site non affilié à la compagnie." : "";
  return {
    title: `Billets de car ${company.name} : trajets et horaires`,
    description: `Consultez les trajets ${company.name}, comparez les horaires et réservez votre place en ligne.${demo}`,
    alternates: { canonical: `/compagnies/${slug}` },
  };
}

export default async function CompanyPage({ params }: Props) {
  await connection();
  const { slug } = await params;
  const company = await resolveCompany(slug);
  if (!company) notFound();

  const now = new Date();
  const routes = await getCompanyRoutes(company.id, now);
  const departures = routes.reduce((sum, r) => sum + r.departures, 0);
  const prices = routes.map((r) => r.minPrice).filter((p): p is number => p !== null);
  const minPrice = prices.length ? Math.min(...prices) : null;

  const jsonLd = {
    "@context": "https://schema.org",
    "@type": "BreadcrumbList",
    itemListElement: [
      { "@type": "ListItem", position: 1, name: "Accueil", item: siteUrl },
      { "@type": "ListItem", position: 2, name: company.name },
    ],
  };

  return (
    <>
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{ __html: JSON.stringify(jsonLd).replace(/</g, "\\u003c") }}
      />

      <section className="hero-bg text-white">
        <Container className="pb-16 pt-8">
          <nav aria-label="Fil d’Ariane" className="text-sm text-white/70">
            <Link href="/" className="hover:text-white">Accueil</Link> /{" "}
            <Link href="/#compagnies" className="hover:text-white">Compagnies</Link>
          </nav>
          <div className="mt-6 flex flex-wrap items-center gap-5">
            <CompanyMark name={company.name} slug={company.slug} className="size-20" />
            <div>
              <h1 className="font-display text-3xl font-extrabold tracking-tight sm:text-5xl">
                Billets de car {company.name}
              </h1>
              <dl className="mt-4 flex flex-wrap gap-3">
                <div className="rounded-2xl bg-white/10 px-5 py-3 ring-1 ring-white/15">
                  <dt className="text-xs text-white/70">Trajets</dt>
                  <dd className="text-xl font-extrabold">{routes.length}</dd>
                </div>
                <div className="rounded-2xl bg-white/10 px-5 py-3 ring-1 ring-white/15">
                  <dt className="text-xs text-white/70">Départs à venir</dt>
                  <dd className="text-xl font-extrabold">{departures}</dd>
                </div>
                <div className="rounded-2xl bg-white/10 px-5 py-3 ring-1 ring-white/15">
                  <dt className="text-xs text-white/70">Prix à partir de</dt>
                  <dd className="text-xl font-extrabold">{minPrice !== null ? formatXof(minPrice) : "–"}</dd>
                </div>
              </dl>
            </div>
          </div>
        </Container>
      </section>

      <Container className="py-12">
        <h2 className="font-display text-2xl font-extrabold tracking-tight">Trajets desservis</h2>
        {routes.length === 0 ? (
          <p className="mt-4 text-muted">Aucun départ n’est programmé pour cette compagnie pour le moment.</p>
        ) : (
          <ul className="mt-6 grid gap-5 sm:grid-cols-2 lg:grid-cols-3">
            {routes.map((r) => {
              const day = r.nextDeparture ? toIsoDay(new Date(r.nextDeparture)) : toIsoDay(now);
              const qs = new URLSearchParams({ from: r.fromSlug, to: r.toSlug, date: day, company: company.slug });
              return (
                <li key={`${r.fromSlug}-${r.toSlug}`}>
                  <RouteCard
                    href={`/recherche?${qs.toString()}`}
                    from={r.fromName}
                    to={r.toName}
                    minPrice={r.minPrice}
                    departures={r.departures}
                    cta="Voir les départs"
                  />
                </li>
              );
            })}
          </ul>
        )}

        {siteConfig.demo && (
          <p className="mt-10 text-sm text-muted">
            Démonstration : ce site n’est affilié à aucune compagnie de transport. Les trajets, horaires et prix
            affichés sont fictifs.
          </p>
        )}
      </Container>
    </>
  );
}