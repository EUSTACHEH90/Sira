import type { MetadataRoute } from "next";
import { connection } from "next/server";
import { routeSlug } from "@/features/search/dates";
import { getPopularRoutes, getCompanies } from "@/features/search/queries";
import { siteUrl } from "@/lib/site";

export default async function sitemap(): Promise<MetadataRoute.Sitemap> {
  await connection();

  const base: MetadataRoute.Sitemap = [
    { url: siteUrl, changeFrequency: "daily", priority: 1 },
    { url: `${siteUrl}/trajets`, changeFrequency: "daily", priority: 0.8 },
  ];

    try {
    const [routes, companies] = await Promise.all([getPopularRoutes(new Date(), 500), getCompanies(new Date())]);
    return [
      ...base,
      ...companies.map((c) => ({
        url: `${siteUrl}/compagnies/${c.slug}`,
        changeFrequency: "daily" as const,
        priority: 0.6,
      })),
      ...routes.map((r) => ({
        url: `${siteUrl}/trajets/${routeSlug(r.fromSlug, r.toSlug)}`,
        changeFrequency: "daily" as const,
        priority: 0.7,
      })),
    ];
  } catch {
    // Si la base est momentanément indisponible, on renvoie au moins les pages de base
    return base;
  }
}