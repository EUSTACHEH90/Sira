import { describe, expect, it } from "vitest";
import { isBookableDay, parseIsoDay, parseRouteSlug, routeSlug, toIsoDay } from "./dates";

describe("parseIsoDay", () => {
  it("accepte une date valide", () => {
    expect(toIsoDay(parseIsoDay("2026-12-07")!)).toBe("2026-12-07");
  });
  it.each(["2026-02-30", "2026-13-01", "07/12/2026", "", "2026-12-7"])("refuse %s", (v) => {
    expect(parseIsoDay(v)).toBeNull();
  });
});

describe("isBookableDay", () => {
  const now = new Date("2026-12-07T15:30:00Z");
  it("accepte aujourd’hui", () => expect(isBookableDay(parseIsoDay("2026-12-07")!, now)).toBe(true));
  it("refuse hier", () => expect(isBookableDay(parseIsoDay("2026-12-06")!, now)).toBe(false));
  it("accepte le 60e jour", () => expect(isBookableDay(parseIsoDay("2027-02-05")!, now)).toBe(true));
  it("refuse le 61e jour", () => expect(isBookableDay(parseIsoDay("2027-02-06")!, now)).toBe(false));
});

describe("route slug", () => {
  it("assemble et relit un trajet", () => {
    const slug = routeSlug("ouagadougou", "bobo-dioulasso");
    expect(slug).toBe("ouagadougou-vers-bobo-dioulasso");
    expect(parseRouteSlug(slug)).toEqual({ from: "ouagadougou", to: "bobo-dioulasso" });
  });
  it.each(["ouagadougou", "a-vers-b-vers-c", "-vers-b", "a-vers-"])("refuse %s", (v) => {
    expect(parseRouteSlug(v)).toBeNull();
  });
});