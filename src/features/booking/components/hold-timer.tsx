"use client";

import { useRouter } from "next/navigation";
import { useEffect, useSyncExternalStore } from "react";

// Horloge partagée : une seule minuterie, lue sans appeler Date.now() pendant le rendu
let snapshot = 0;
let timer: ReturnType<typeof setInterval> | undefined;
const listeners = new Set<() => void>();

const nowSeconds = () => Math.floor(Date.now() / 1000);

function subscribe(listener: () => void) {
  listeners.add(listener);
  if (listeners.size === 1) {
    snapshot = nowSeconds();
    timer = setInterval(() => {
      snapshot = nowSeconds();
      listeners.forEach((l) => l());
    }, 1000);
  }
  return () => {
    listeners.delete(listener);
    if (listeners.size === 0 && timer) {
      clearInterval(timer);
      timer = undefined;
      snapshot = 0;
    }
  };
}

const getSnapshot = () => snapshot;
const getServerSnapshot = () => 0;

export function HoldTimer({ expiresAt }: { expiresAt: string }) {
  const router = useRouter();
  const now = useSyncExternalStore(subscribe, getSnapshot, getServerSnapshot);
  const end = Math.floor(new Date(expiresAt).getTime() / 1000);
  const left = now === 0 ? null : Math.max(0, end - now);

  useEffect(() => {
    if (left === 0) router.refresh(); // la page serveur affichera le message d'expiration
  }, [left, router]);

  const text =
    left === null
      ? "--:--"
      : `${String(Math.floor(left / 60)).padStart(2, "0")}:${String(left % 60).padStart(2, "0")}`;
  const urgent = left !== null && left <= 60;

  return (
    <p
      role="timer"
      className={`inline-flex items-center gap-2 rounded-full px-4 py-2 text-sm font-bold ring-1 ${
        urgent ? "bg-danger text-white ring-danger" : "bg-white/10 text-white ring-white/20"
      }`}
    >
      <svg viewBox="0 0 24 24" aria-hidden="true" className="size-5" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round">
        <circle cx="12" cy="13" r="8" />
        <path d="M12 9v4l2 2M9 3h6" />
      </svg>
      Places réservées pendant encore <span className="tabular-nums">{text}</span>
    </p>
  );
}