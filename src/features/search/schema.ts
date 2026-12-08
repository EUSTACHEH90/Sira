import { z } from "zod";
import { SLUG_RE } from "@/lib/slug";
import { parseIsoDay } from "./dates";

const citySlug = z.string().max(60).regex(SLUG_RE);

export const searchParamsSchema = z
  .object({
    from: citySlug,
    to: citySlug,
    date: z.string().refine((v) => parseIsoDay(v) !== null),
  })
  .refine((v) => v.from !== v.to, { path: ["to"] });

export type SearchParams = z.infer<typeof searchParamsSchema>;

/** Les paramètres d'URL peuvent être répétés (?a=1&a=2) : on garde la première valeur. */
export function first(v: string | string[] | undefined): string | undefined {
  return Array.isArray(v) ? v[0] : v;
}