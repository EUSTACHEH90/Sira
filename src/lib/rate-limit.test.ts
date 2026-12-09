import { beforeEach, describe, expect, it } from "vitest";
import { rateLimit, resetRateLimit } from "./rate-limit";

describe("rateLimit", () => {
  beforeEach(resetRateLimit);

  it("bloque au-delà de la limite puis libère après la fenêtre", () => {
    const t0 = 1_000_000;
    expect(rateLimit("a", 2, 1000, t0).ok).toBe(true);
    expect(rateLimit("a", 2, 1000, t0 + 1).ok).toBe(true);
    const blocked = rateLimit("a", 2, 1000, t0 + 2);
    expect(blocked.ok).toBe(false);
    expect(blocked.retryAfterSec).toBeGreaterThan(0);
    expect(rateLimit("a", 2, 1000, t0 + 1500).ok).toBe(true);
  });

  it("compte séparément chaque clé", () => {
    expect(rateLimit("a", 1, 1000, 5).ok).toBe(true);
    expect(rateLimit("b", 1, 1000, 5).ok).toBe(true);
    expect(rateLimit("a", 1, 1000, 6).ok).toBe(false);
  });
});