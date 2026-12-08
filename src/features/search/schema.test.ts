import { describe, expect, it } from "vitest";
import { searchParamsSchema } from "./schema";

const ok = { from: "ouagadougou", to: "bobo-dioulasso", date: "2026-12-10" };

describe("searchParamsSchema", () => {
  it("accepte une recherche valide", () => expect(searchParamsSchema.safeParse(ok).success).toBe(true));
  it("refuse le même départ et la même arrivée", () => {
    expect(searchParamsSchema.safeParse({ ...ok, to: "ouagadougou" }).success).toBe(false);
  });
  it("refuse une date impossible", () => {
    expect(searchParamsSchema.safeParse({ ...ok, date: "2026-02-30" }).success).toBe(false);
  });
  it("refuse une tentative d’injection", () => {
    expect(searchParamsSchema.safeParse({ ...ok, from: "x'; drop table trips;--" }).success).toBe(false);
  });
  it("refuse les paramètres manquants", () => {
    expect(searchParamsSchema.safeParse({ from: "ouagadougou" }).success).toBe(false);
  });
});