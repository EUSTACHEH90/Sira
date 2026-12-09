import "server-only";
import { headers } from "next/headers";

/** Adresse IP du visiteur (Vercel renseigne x-forwarded-for avec la vraie IP). */
export async function clientIp(): Promise<string> {
  const h = await headers();
  const forwarded = h.get("x-forwarded-for")?.split(",")[0]?.trim();
  return (forwarded || h.get("x-real-ip") || "local").slice(0, 64);
}