import { Container } from "@/components/ui/container";

export default function SearchLoading() {
  return (
    <Container className="py-8" role="status" aria-live="polite">
      <div className="h-40 animate-pulse rounded-2xl bg-line md:h-28" />
      <div className="mt-8 h-9 w-72 max-w-full animate-pulse rounded-lg bg-line" />
      <div className="mt-6 space-y-3">
        {Array.from({ length: 4 }, (_, i) => (
          <div key={i} className="h-24 animate-pulse rounded-2xl bg-line" />
        ))}
      </div>
      <span className="sr-only">Chargement des départs…</span>
    </Container>
  );
}