import { Container } from "@/components/ui/container";
import { siteConfig, siteUrl } from "@/lib/site";

const jsonLd = {
  "@context": "https://schema.org",
  "@type": "WebSite",
  name: siteConfig.name,
  url: siteUrl,
  inLanguage: "fr",
};

const points = [
  { title: "Zéro file d’attente", text: "Réservez depuis votre téléphone, où que vous soyez." },
  { title: "Votre place assurée", text: "Choisissez votre siège sur le plan du car." },
  { title: "Billet avec QR code", text: "Présentez-le simplement au départ, sans papier." },
];

export default function HomePage() {
  return (
    <>
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{ __html: JSON.stringify(jsonLd).replace(/</g, "\\u003c") }}
      />
      <section className="border-b border-line bg-surface">
        <Container className="py-16 sm:py-24">
          <h1 className="max-w-2xl text-4xl font-extrabold leading-tight tracking-tight sm:text-5xl">
            Votre billet de car, <span className="text-brand">sans file d’attente.</span>
          </h1>
          <p className="mt-5 max-w-xl text-lg text-muted">{siteConfig.description}</p>
        </Container>
      </section>

      <section>
        <Container className="grid gap-6 py-14 sm:grid-cols-3">
          {points.map((p) => (
            <div key={p.title} className="rounded-2xl border border-line bg-surface p-6">
              <h2 className="text-lg font-bold">{p.title}</h2>
              <p className="mt-2 text-muted">{p.text}</p>
            </div>
          ))}
        </Container>
      </section>
    </>
  );
}