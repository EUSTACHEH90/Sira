import { sql } from "drizzle-orm";
import { db } from "@/db";

export async function GET() {
  const headers = { "Cache-Control": "no-store" };
  try {
    await db.execute(sql`select 1`);
    return Response.json({ status: "ok" }, { headers });
  } catch {
    // On ne renvoie jamais le détail de l'erreur
    return Response.json({ status: "error" }, { status: 503, headers });
  }
}