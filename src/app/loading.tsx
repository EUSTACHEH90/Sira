import { Container } from "@/components/ui/container";

export default function Loading() {
  return (
    <Container className="py-24" role="status" aria-live="polite">
      <div className="h-8 w-48 animate-pulse rounded-lg bg-line" />
      <div className="mt-4 h-4 w-72 max-w-full animate-pulse rounded bg-line" />
      <span className="sr-only">Chargement…</span>
    </Container>
  );
}