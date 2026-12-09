import { describe, expect, it } from "vitest";
import { buildSeatRows, seatPosition } from "./seat-layout";

describe("buildSeatRows", () => {
  it("place 50 sièges, chacun une seule fois", () => {
    const all = buildSeatRows(50).flatMap((r) => [...r.left, ...r.right]);
    expect(all).toHaveLength(50);
    expect(new Set(all).size).toBe(50);
    expect(Math.min(...all)).toBe(1);
    expect(Math.max(...all)).toBe(50);
  });

  it("laisse la dernière rangée incomplète", () => {
    const rows = buildSeatRows(50);
    expect(rows).toHaveLength(13);
    expect(rows[12]).toEqual({ left: [49, 50], right: [] });
  });

  it("gère un petit car", () => {
    expect(buildSeatRows(3)).toEqual([{ left: [1, 2], right: [3] }]);
  });
});

describe("seatPosition", () => {
  it("fenêtre aux extrémités, couloir au milieu", () => {
    expect(seatPosition(1)).toBe("fenêtre");
    expect(seatPosition(2)).toBe("couloir");
    expect(seatPosition(3)).toBe("couloir");
    expect(seatPosition(4)).toBe("fenêtre");
    expect(seatPosition(5)).toBe("fenêtre");
  });
});