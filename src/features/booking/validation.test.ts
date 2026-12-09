import { describe, expect, it } from "vitest";
import { parseHoldForm } from "./validation";

function form(entries: Record<string, string | string[]>) {
  const f = new FormData();
  for (const [key, value] of Object.entries(entries)) {
    for (const v of Array.isArray(value) ? value : [value]) f.append(key, v);
  }
  return f;
}

const valid = {
  tripId: "12",
  seat: ["14", "3"],
  passenger_14: "Aïssata Ouédraogo",
  passenger_3: "N’Dri-Kone",
  phone: "70 12 34 56",
  email: "",
};

describe("parseHoldForm", () => {
  it("accepte une réservation valide et normalise les données", () => {
    const r = parseHoldForm(form(valid));
    expect(r.ok).toBe(true);
    if (r.ok) {
      expect(r.data.phone).toBe("+22670123456");
      expect(r.data.seats.map((s) => s.seatNumber)).toEqual([3, 14]);
      expect(r.data.seats[0].passengerName).toBe("N'Dri-Kone");
      expect(r.data.email).toBeNull();
    }
  });

  it("refuse une réservation sans place", () => {
    expect(parseHoldForm(form({ ...valid, seat: [] })).ok).toBe(false);
  });

  it("refuse plus de 6 places", () => {
    const seats = ["1", "2", "3", "4", "5", "6", "7"];
    expect(parseHoldForm(form({ ...valid, seat: seats })).ok).toBe(false);
  });

  it("refuse une place en double", () => {
    expect(parseHoldForm(form({ ...valid, seat: ["3", "3"] })).ok).toBe(false);
  });

  it("refuse un nom de passager invalide", () => {
    const r = parseHoldForm(form({ ...valid, passenger_3: "12345" }));
    expect(r.ok).toBe(false);
    if (!r.ok) expect(r.errors.passengers?.[3]).toBeDefined();
  });

  it("refuse un numéro invalide", () => {
    const r = parseHoldForm(form({ ...valid, phone: "123" }));
    expect(r.ok).toBe(false);
    if (!r.ok) expect(r.errors.phone).toBeDefined();
  });

  it("refuse un e-mail invalide", () => {
    const r = parseHoldForm(form({ ...valid, email: "pas-un-email" }));
    expect(r.ok).toBe(false);
  });

  it("refuse un départ invalide", () => {
    expect(parseHoldForm(form({ ...valid, tripId: "abc" })).ok).toBe(false);
  });
});