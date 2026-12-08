"use client";

import { Container } from "@/components/ui/container";

export default function ErrorPage({ reset }: { error: Error & { digest?: string }; reset: () => void }) {
  return (
    <Container className="py-24 text-center">
      <h1 className="text-2xl font-bold">Un problème est survenu</h1>
      <p className="mt-2 text-muted">Veuillez réessayer. Si le problème persiste, revenez un peu plus tard.</p>
      <button
        type="button"
        onClick={reset}
        className="mt-8 inline-flex min-h-11 items-center rounded-xl bg-brand px-5 py-2.5 font-semibold text-brand-ink"
      >
        Réessayer
      </button>
    </Container>
  );
}