// Limitation en mémoire : suffisante contre les abus simples, mais propre à chaque instance serverless.
// Pour une limitation partagée en production, brancher Upstash Redis derrière la même signature.
type Entry = { hits: number[]; windowMs: number };

const store = new Map<string, Entry>();
let lastSweep = 0;

export type RateLimitResult = { ok: boolean; retryAfterSec: number };

export function rateLimit(key: string, limit: number, windowMs: number, now = Date.now()): RateLimitResult {
  if (now - lastSweep > 60_000) {
    lastSweep = now;
    for (const [k, e] of store) {
      if (e.hits.length === 0 || now - e.hits[e.hits.length - 1] > e.windowMs) store.delete(k);
    }
  }
  if (store.size > 10_000) store.clear(); // garde-fou mémoire

  const entry = store.get(key) ?? { hits: [], windowMs };
  entry.hits = entry.hits.filter((t) => now - t < windowMs);

  if (entry.hits.length >= limit) {
    store.set(key, entry);
    return { ok: false, retryAfterSec: Math.max(1, Math.ceil((entry.hits[0] + windowMs - now) / 1000)) };
  }

  entry.hits.push(now);
  entry.windowMs = windowMs;
  store.set(key, entry);
  return { ok: true, retryAfterSec: 0 };
}

export function resetRateLimit() {
  store.clear();
  lastSweep = 0;
}