import Link from "next/link";
import { Container } from "@/components/ui/container";
import { NAV } from "@/lib/constants";
import { siteConfig } from "@/lib/site";

export function SiteHeader() {
  return (
    <header
      className="sticky top-0 z-30 border-b border-line bg-surface/90 backdrop-blur print:hidden"
      style={{ paddingTop: "env(safe-area-inset-top, 0px)" }}
    >
      <Container className="flex h-16 items-center justify-between">
        <Link href="/" className="flex items-center gap-2.5 font-display text-2xl font-extrabold tracking-tight text-deep">
          <span aria-hidden="true" className="grid size-10 place-items-center rounded-xl bg-brand text-brand-ink shadow-sm">
            <svg viewBox="0 0 24 24" className="size-5" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
              <rect x="3" y="4" width="18" height="13" rx="2" />
              <path d="M3 11h18M7 20v-3M17 20v-3" />
            </svg>
          </span>
          {siteConfig.name}
        </Link>

        <nav aria-label="Navigation principale" className="flex items-center gap-2">
          {NAV.map((item) => (
            <Link
              key={item.href}
              href={item.href}
              className="inline-flex min-h-11 items-center rounded-lg px-3 text-sm font-semibold text-muted transition hover:text-ink"
            >
              {item.label}
            </Link>
          ))}
          <Link
            href="/#reserver"
            className="hidden min-h-11 items-center rounded-xl bg-brand px-5 text-sm font-bold text-brand-ink shadow-sm transition hover:bg-brand/90 sm:inline-flex"
          >
            Réserver
          </Link>
        </nav>
      </Container>
    </header>
  );
}