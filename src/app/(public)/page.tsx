import Link from "next/link";
import { connection } from "next/server";
import { Container } from "@/components/ui/container";
import { TicketPreview } from "@/components/ui/ticket-preview";
import { CompanyCard } from "@/features/search/components/company-card";
import { RouteCard } from "@/features/search/components/route-card";
import { SearchForm } from "@/features/search/components/search-form";
import { routeSlug } from "@/features/search/dates";
import { getCities, getCompanies, getPopularRoutes } from "@/features/search/queries";
import { siteConfig, siteUrl } from "@/lib/site";

const jsonLd = {
  "@context": "https://schema.org",
  "@type": "WebSite",
  name: siteConfig.name,
  url: siteUrl,
  inLanguage: "fr",
};

const perks = ["Choix de votre place", "Billet avec QR code", "Réservation 24h/24"];

const steps = [
  { title: "Cherchez", text: "Indiquez votre ville de départ, votre destination et la date du voyage." },
  { title: "Choisissez", text: "Comparez les horaires et les prix, puis sélectionnez votre place sur le plan du car." },
  { title: "Voyagez", text: "Recevez votre billet avec QR code et présentez-le simplement au départ." },
];

const benefits = [
  { title: "Zéro file d’attente", text: "Réservez depuis votre téléphone, où que vous soyez." },
  { title: "Votre place assurée", text: "Vous choisissez votre siège avant de payer." },
  { title: "Toutes les compagnies", text: "Comparez les horaires et les prix au même endroit." },
  { title: "Billet sans papier", text: "Un QR code à présenter au départ, c’est tout." },
];

function Check() {
  return (
    <svg viewBox="0 0 24 24" aria-hidden="true" className="size-5 shrink-0" fill="none" stroke="currentColor" strokeWidth="3" strokeLinecap="round" strokeLinejoin="round">
      <path d="m5 12 5 5 9-10" />
    </svg>
  );
}

export default async function HomePage() {
  await connection(); // page rendue à chaque visite : les départs changent
  const now = new Date();
  const [cities, routes, companies] = await Promise.all([getCities(), getPopularRoutes(now, 6), getCompanies(now)]);

  return (
    <>
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{ __html: JSON.stringify(jsonLd).replace(/</g, "\\u003c") }}
      />

      {/* Bandeau d'accueil */}
      <section className="hero-bg text-white">
        <Container className="grid items-center gap-10 pb-36 pt-12 md:grid-cols-[1.15fr_1fr] md:pb-44 md:pt-16">
          <div>
            <p className="inline-flex items-center gap-2 rounded-full bg-white/10 px-4 py-1.5 text-sm font-medium ring-1 ring-white/20">
              <span aria-hidden="true" className="size-2 rounded-full bg-accent" />
              Billets de car au Burkina Faso
            </p>
            <h1 className="mt-5 font-display text-4xl font-extrabold leading-[1.05] tracking-tight sm:text-5xl lg:text-6xl">
              Voyagez en car, <span className="text-accent">sans file d’attente.</span>
            </h1>
            <p className="mt-5 max-w-xl text-lg text-white/80">{siteConfig.description}</p>

            <ul className="mt-6 flex flex-wrap gap-x-6 gap-y-2 text-sm font-semibold">
              {perks.map((p) => (
                <li key={p} className="flex items-center gap-2 text-accent">
                  <Check />
                  <span className="text-white">{p}</span>
                </li>
              ))}
            </ul>

            {companies.length > 0 && (
              <div className="mt-8">
                <p className="text-sm font-semibold text-white/70">Réservez chez</p>
                <ul className="mt-3 flex flex-wrap gap-2">
                  {companies.map((c) => (
                    <li key={c.slug}>
                      <Link
                        href={`/compagnies/${c.slug}`}
                        className="inline-flex min-h-10 items-center rounded-full bg-white/10 px-4 text-sm font-bold ring-1 ring-white/20 transition hover:bg-white hover:text-deep"
                      >
                        {c.name}
                      </Link>
                    </li>
                  ))}
                </ul>
              </div>
            )}
          </div>

          <div className="hidden md:block">
            <div className="float mx-auto max-w-sm">
              <TicketPreview />
            </div>
          </div>
        </Container>
      </section>

      {/* Recherche, chevauche le bandeau */}
      <section id="reserver" className="scroll-mt-24">
        <Container className="relative z-10 -mt-28 md:-mt-32">
          <SearchForm cities={cities} />
        </Container>
      </section>

      {/* Compagnies */}
      <section id="compagnies" className="scroll-mt-24">
        <Container className="pt-20">
          <h2 className="font-display text-3xl font-extrabold tracking-tight sm:text-4xl">
            Nos compagnies de transport
          </h2>
          <p className="mt-2 max-w-xl text-muted">
            Choisissez votre compagnie, ou comparez toutes les offres sur un même trajet.
          </p>

          <ul className="mt-8 grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
            {companies.map((c) => (
              <li key={c.slug}>
                <CompanyCard
                  href={`/compagnies/${c.slug}`}
                  name={c.name}
                  slug={c.slug}
                  cities={c.cities}
                  departures={c.departures}
                  minPrice={c.minPrice}
                />
              </li>
            ))}
            <li>
              <Link
                href="/trajets"
                className="flex h-full min-h-40 flex-col items-center justify-center rounded-3xl border-2 border-dashed border-brand/40 bg-brand/5 p-5 text-center font-bold text-brand transition hover:border-brand hover:bg-brand/10"
              >
                Comparer toutes les compagnies
                <span aria-hidden="true" className="mt-1 text-xl">→</span>
              </Link>
            </li>
          </ul>

          {siteConfig.demo && (
            <p className="mt-6 text-sm text-muted">
              Démonstration : les noms de compagnies sont cités à titre d’exemple, sans affiliation, et les horaires
              et les prix sont fictifs.
            </p>
          )}
        </Container>
      </section>

      {/* Trajets populaires */}
      {routes.length > 0 && (
        <section>
          <Container className="pt-20">
            <div className="flex flex-wrap items-end justify-between gap-3">
              <div>
                <h2 className="font-display text-3xl font-extrabold tracking-tight sm:text-4xl">Trajets populaires</h2>
                <p className="mt-2 text-muted">Les liaisons les plus recherchées du moment.</p>
              </div>
              <Link href="/trajets" className="font-bold text-brand hover:underline">
                Voir tous les trajets →
              </Link>
            </div>
            <ul className="mt-8 grid gap-5 sm:grid-cols-2 lg:grid-cols-3">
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
          </Container>
        </section>
      )}

      {/* Comment ça marche */}
      <section>
        <Container className="pt-20">
          <h2 className="font-display text-3xl font-extrabold tracking-tight sm:text-4xl">Comment ça marche</h2>
          <ol className="mt-8 grid gap-5 md:grid-cols-3">
            {steps.map((s, i) => (
              <li key={s.title} className="rounded-3xl border border-line bg-surface p-6 shadow-sm">
                <span className="grid size-11 place-items-center rounded-full bg-accent font-display text-xl font-extrabold text-deep">
                  {i + 1}
                </span>
                <h3 className="mt-4 text-xl font-bold">{s.title}</h3>
                <p className="mt-2 text-muted">{s.text}</p>
              </li>
            ))}
          </ol>
        </Container>
      </section>

      {/* Avantages */}
      <section>
        <Container className="pt-16">
          <ul className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
            {benefits.map((b) => (
              <li key={b.title} className="flex gap-3 rounded-2xl bg-brand/5 p-5">
                <span className="mt-0.5 text-brand">
                  <Check />
                </span>
                <div>
                  <p className="font-bold">{b.title}</p>
                  <p className="mt-1 text-sm text-muted">{b.text}</p>
                </div>
              </li>
            ))}
          </ul>
        </Container>
      </section>

      {/* Appel final */}
      <section className="mt-20">
        <div className="hero-bg text-white">
          <Container className="flex flex-col items-start justify-between gap-6 py-14 md:flex-row md:items-center">
            <div>
              <h2 className="font-display text-3xl font-extrabold tracking-tight sm:text-4xl">Prêt à partir ?</h2>
              <p className="mt-2 text-white/80">Trouvez votre départ en quelques secondes.</p>
            </div>
            <Link
              href="/#reserver"
              className="inline-flex min-h-12 items-center rounded-xl bg-accent px-8 font-bold text-deep shadow-lg transition hover:-translate-y-0.5"
            >
              Rechercher un départ
            </Link>
          </Container>
        </div>
      </section>
    </>
  );
}