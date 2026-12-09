"use client";

import { useState } from "react";

export function TicketActions({ title }: { title: string }) {
  const [message, setMessage] = useState("");

  async function share() {
    const url = window.location.href;
    try {
      if (navigator.share) {
        await navigator.share({ title, url });
        return;
      }
      await navigator.clipboard.writeText(url);
      setMessage("Lien copié.");
    } catch {
      // partage annulé par l'utilisateur
    }
  }

  const button =
    "inline-flex min-h-11 items-center justify-center rounded-xl border-2 border-line bg-surface px-5 font-bold transition hover:border-brand";

  return (
    <div className="flex flex-wrap items-center gap-3 print:hidden">
      <button type="button" onClick={() => window.print()} className={button}>
        Imprimer ou enregistrer en PDF
      </button>
      <button type="button" onClick={share} className={button}>
        Partager le lien
      </button>
      <span role="status" className="text-sm font-medium text-brand">
        {message}
      </span>
    </div>
  );
}