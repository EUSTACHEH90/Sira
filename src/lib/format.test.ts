import { describe, expect, it } from "vitest";
import { hourInBf, formatXof, normalizeBfPhone } from "./format";

describe("formatXof", () => {
  it("formate un montant en francs CFA", () => {
    expect(formatXof(7000).replace(/\s/g, " ")).toBe("7 000 F CFA");
  });
});

describe("normalizeBfPhone", () => {
  it.each([
    ["70 12 34 56", "+22670123456"],
    ["+226 70 12 34 56", "+22670123456"],
    ["00226 70123456", "+22670123456"],
    ["22670123456", "+22670123456"],
  ])("accepte %s", (input, expected) => {
    expect(normalizeBfPhone(input)).toBe(expected);
  });

  it.each(["", "1234", "abcdefgh", "+33 6 12 34 56 78"])("refuse %s", (input) => {
    expect(normalizeBfPhone(input)).toBeNull();
  });
});

describe("hourInBf", () => {
  it("lit l’heure locale (UTC+0)", () => {
    expect(hourInBf("2026-12-07T06:30:00Z")).toBe(6);
    expect(hourInBf("2026-12-07T18:05:00Z")).toBe(18);
  });
});