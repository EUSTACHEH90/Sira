import { describe, expect, it } from "vitest";
import { companyColor, initials } from "./company";

describe("initials", () => {
  it.each([
    ["SBTA", "SBTA"],
    ["TSR", "TSR"],
    ["Faso Voyages", "FV"],
    ["Rakieta", "R"],
  ])("%s -> %s", (name, expected) => expect(initials(name)).toBe(expected));
});

describe("companyColor", () => {
  it("est stable pour un même slug", () => {
    expect(companyColor("sbta")).toBe(companyColor("sbta"));
  });
});