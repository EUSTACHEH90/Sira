import "server-only";
import { z } from "zod";

const schema = z.object({
  DATABASE_URL: z.string().regex(/^postgres(ql)?:\/\//, "DATABASE_URL doit commencer par postgresql://"),
  SITE_URL: z.url().optional(),
  PAYMENT_PROVIDER: z.enum(["simulation", "disabled"]).default("simulation"),
});

const parsed = schema.safeParse({
  DATABASE_URL: process.env.DATABASE_URL,
  SITE_URL: process.env.SITE_URL || undefined,
  PAYMENT_PROVIDER: process.env.PAYMENT_PROVIDER || undefined,
});

if (!parsed.success) {
  // On liste les variables fautives sans jamais afficher leurs valeurs.
  const bad = parsed.error.issues.map((i) => i.path.join(".")).join(", ");
  throw new Error(`Configuration invalide, vérifiez : ${bad}`);
}

export const env = parsed.data;