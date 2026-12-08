import { loadEnvConfig } from "@next/env";
import { slugify } from "../lib/slug";

loadEnvConfig(process.cwd());

const CITY_NAMES = ["Ouagadougou", "Bobo-Dioulasso", "Koudougou", "Ouahigouya", "Banfora", "Fada N'Gourma"];

// [départ, arrivée, prix de base en FCFA]. DONNÉES DE DÉMONSTRATION : prix inventés.
const ROUTES: [string, string, number][] = [
  ["Ouagadougou", "Bobo-Dioulasso", 7000],
  ["Ouagadougou", "Koudougou", 2500],
  ["Ouagadougou", "Ouahigouya", 4000],
  ["Ouagadougou", "Fada N'Gourma", 4000],
  ["Bobo-Dioulasso", "Banfora", 2000],
  ["Ouagadougou", "Banfora", 9000],
  ["Bobo-Dioulasso", "Koudougou", 5000],
];

// DONNÉES DE DÉMONSTRATION : les trajets et horaires attribués à chaque nom sont fictifs.
// Pour utiliser des noms fictifs, changez simplement `name` et `slug`.
const COMPANIES = [
  { name: "SBTA", slug: "sbta", offset: 0, times: ["06:00", "13:00", "20:00"], routes: [0, 1, 2, 5] },
  { name: "Rakieta", slug: "rakieta", offset: 500, times: ["07:00", "15:00"], routes: [0, 3, 2] },
  { name: "STAF", slug: "staf", offset: -500, times: ["06:30", "14:30"], routes: [0, 1, 6, 4] },
  { name: "Rahimo", slug: "rahimo", offset: 0, times: ["08:00", "16:00"], routes: [0, 4, 5, 6] },
  { name: "Elitis", slug: "elitis", offset: 1000, times: ["09:00", "17:30"], routes: [0, 5, 3] },
  { name: "TSR", slug: "tsr", offset: -250, times: ["05:30", "12:30", "19:00"], routes: [0, 2, 1] },
  { name: "Farafina", slug: "farafina", offset: 250, times: ["10:00", "18:30"], routes: [0, 4, 6, 5] },
];

const DAYS = 7;

async function main() {
  // Import dynamique : DATABASE_URL doit être chargée avant la création du client
  const { createDb } = await import("./client");
  const db = createDb(process.env.DATABASE_URL!);
  const { bookedSeats, bookings, cities, companies, payments, trips } = await import("./schema");

  // Vider dans l'ordre des dépendances
  await db.delete(payments);
  await db.delete(bookedSeats);
  await db.delete(bookings);
  await db.delete(trips);
  await db.delete(cities);
  await db.delete(companies);

  const cityRows = await db
    .insert(cities)
    .values(CITY_NAMES.map((name) => ({ name, slug: slugify(name) })))
    .returning();
  const cityId = new Map(cityRows.map((c) => [c.name, c.id]));

  const companyRows = await db
    .insert(companies)
    .values(COMPANIES.map(({ name, slug }) => ({ name, slug })))
    .returning();
  const companyId = new Map(companyRows.map((c) => [c.slug, c.id]));

  const rows: (typeof trips.$inferInsert)[] = [];
  for (let d = 0; d <= DAYS; d++) {
    for (const company of COMPANIES) {
      for (const routeIndex of company.routes) {
        const [from, to, base] = ROUTES[routeIndex];
        for (const [a, b] of [[from, to], [to, from]]) {
          for (const time of company.times) {
            const [h, m] = time.split(":").map(Number);
            const departureAt = new Date();
            departureAt.setUTCHours(h, m, 0, 0); // le Burkina Faso est à UTC+0
            departureAt.setUTCDate(departureAt.getUTCDate() + d);
            rows.push({
              companyId: companyId.get(company.slug)!,
              fromCityId: cityId.get(a)!,
              toCityId: cityId.get(b)!,
              departureAt,
              priceXof: base + company.offset,
              totalSeats: 50,
            });
          }
        }
      }
    }
  }

  for (let i = 0; i < rows.length; i += 500) {
    await db.insert(trips).values(rows.slice(i, i + 500));
  }
  console.log(`OK : ${cityRows.length} villes, ${companyRows.length} compagnies, ${rows.length} départs.`);
}

main().catch((err) => {
  console.error(err);
  process.exit(1);
});