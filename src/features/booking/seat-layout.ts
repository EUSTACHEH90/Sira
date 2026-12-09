export type SeatRow = { left: number[]; right: number[] };

/** Car 2 + 2 : sièges numérotés rangée par rangée, la dernière rangée peut être incomplète. */
export function buildSeatRows(totalSeats: number): SeatRow[] {
  const rows: SeatRow[] = [];
  for (let n = 1; n <= totalSeats; n += 4) {
    const nums = [n, n + 1, n + 2, n + 3].filter((x) => x <= totalSeats);
    rows.push({ left: nums.slice(0, 2), right: nums.slice(2, 4) });
  }
  return rows;
}

export function seatPosition(seat: number): "fenêtre" | "couloir" {
  const i = (seat - 1) % 4;
  return i === 0 || i === 3 ? "fenêtre" : "couloir";
}