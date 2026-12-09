import { describe, expect, it } from "vitest";
import { newAccessToken, newTicketCode, qrPayload, TICKET_CODE_RE, TOKEN_RE } from "./tokens";

describe("tokens", () => {
  it("génère un jeton de 32 caractères URL-safe", () => {
    expect(TOKEN_RE.test(newAccessToken())).toBe(true);
  });

  it("ne produit pas de doublon sur 1000 tirages", () => {
    const set = new Set(Array.from({ length: 1000 }, newAccessToken));
    expect(set.size).toBe(1000);
  });

  it("génère un code de billet lisible", () => {
    for (let i = 0; i < 50; i++) expect(TICKET_CODE_RE.test(newTicketCode())).toBe(true);
  });

  it("refuse les jetons mal formés", () => {
    expect(TOKEN_RE.test("court")).toBe(false);
    expect(TOKEN_RE.test("a".repeat(31) + "/")).toBe(false);
    expect(TOKEN_RE.test("a'; drop table bookings;--")).toBe(false);
  });

  it("préfixe le contenu du QR code", () => {
    expect(qrPayload("ABCD-EFGH-JKLM")).toBe("SIRA:ABCD-EFGH-JKLM");
  });
});