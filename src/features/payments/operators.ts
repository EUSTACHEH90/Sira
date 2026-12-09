export const OPERATORS = [
  { id: "orange", name: "Orange Money" },
  { id: "moov", name: "Moov Money" },
  { id: "coris", name: "Coris Money" },
] as const;

export function getOperator(id: string) {
  return OPERATORS.find((o) => o.id === id) ?? null;
}