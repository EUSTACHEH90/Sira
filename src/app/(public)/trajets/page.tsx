import type { Metadata } from "next";
import { connection } from "next/server";
import { Container } from "@/components/ui/container";
import { RouteCard } from "@/features/search/components/route-card";
import { SearchForm } from "@/features/search/components/search-form";
import { routeSlug } from "@/features/search/dates";
import { getCities, getPopularRoutes } from "@/features/search/queries";

export const metadata: Metadata = {
  title: "Tous les trajets en car au Burkina Faso",
  description: "Retrouvez les trajets en car entre les grandes villes du Burkina Faso, avec prix et départs à venir.",
  alternates: { canonical: "/trajets" },
};

export default async function RoutesPage() {
  await connection();
  const now = new Date();
  const [cities, routes] = await Promise.all([getCities(), getPopularRoutes(now, 100)]);

  return (
    <>
      <section className="hero-bg text-white">
        <Container className="pb-28 pt-12">
          <h1 className="font-display text-4xl font-extrabold tracking-tight sm:text-5xl">Tous les trajets</h1>
          <p className="mt-3 max-w-xl text-lg text-white/80">
            Choisissez votre trajet pour voir les prochains départs, les compagnies et les prix.
          </p>
        </Container>
      </section>

      <Container className="relative z-10 -mt-16 pb-8">
        <SearchForm cities={cities} />

        {routes.length === 0 ? (
          <p className="mt-12 text-muted">Aucun départ n’est programmé pour le moment.</p>
        ) : (
          <ul className="mt-12 grid gap-5 sm:grid-cols-2 lg:grid-cols-3">
            {routes.map((r) => (
              <li key={`${r.fromSlug}-${r.toSlug}`}>
                <RouteCard
                  href={`/trajets/${routeSlug(r.fromSlug, r.toSlug)}`}
                  from={r.fromName}
                  to={r.toName}
                  minPrice={r.minPrice}
                  departures={r.departures}
                  companies={r.companies}
                />
              </li>
            ))}
          </ul>
        )}
      </Container>
    </>
  );
}