import { describe, expect, it } from "vitest";
import { qrModel } from "./qr";

describe("qrModel", () => {
  it("produit une matrice carrée valide", () => {
    const { size, d } = qrModel("SIRA:K7QM-2XHD-9PTR");
    expect(size).toBeGreaterThanOrEqual(21);
    expect(size % 4).toBe(1); // 17 + 4 × version
    expect(d.startsWith("M")).toBe(true);
  });
});