import { describe, expect, it } from "vitest";
import { SLUG_RE, slugify } from "./slug";

describe("slugify", () => {
  it.each([
    ["Ouagadougou", "ouagadougou"],
    ["Bobo-Dioulasso", "bobo-dioulasso"],
    ["Fada N'Gourma", "fada-n-gourma"],
    ["Kaya  ", "kaya"],
  ])("%s -> %s", (input, expected) => {
    expect(slugify(input)).toBe(expected);
  });
});

describe("SLUG_RE", () => {
  it("accepte un slug propre", () => expect(SLUG_RE.test("bobo-dioulasso")).toBe(true));
  it.each(["", "Bobo", "a--b", "-a", "a b", "a'; drop table cities;--"])("refuse %s", (v) => {
    expect(SLUG_RE.test(v)).toBe(false);
  });
});