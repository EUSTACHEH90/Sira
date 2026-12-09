import Link from "next/link";
import { Container } from "@/components/ui/container";
import { siteConfig } from "@/lib/site";

export function SiteFooter() {
  return (
    <footer className="mt-16 bg-deep text-white print:hidden">
      <Container className="grid gap-8 py-12 sm:grid-cols-[1.5fr_1fr]">
        <div>
          <p className="font-display text-2xl font-extrabold">{siteConfig.name}</p>
          <p className="mt-2 max-w-md text-white/70">{siteConfig.tagline}.</p>
        </div>
        <nav aria-label="Pied de page">
          <ul className="space-y-2 text-white/80">
            <li><Link href="/" className="hover:text-accent">Accueil</Link></li>
            <li><Link href="/trajets" className="hover:text-accent">Tous les trajets</Link></li>
          </ul>
        </nav>
      </Container>
      <div className="border-t border-white/10">
        <Container className="py-5 text-sm text-white/60">
          Projet de démonstration. Les noms de compagnies sont cités à titre d’exemple : ce site n’est affilié à
          aucune compagnie de transport, et les horaires et les prix affichés sont fictifs.
        </Container>
        <li><Link href="/#compagnies" className="hover:text-accent">Compagnies</Link></li>
      </div>
    </footer>
  );
}