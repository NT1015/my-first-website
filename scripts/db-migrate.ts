/** Applies SQL migrations from ./drizzle to the database in DATABASE_URL (or the local PGlite database). */
import path from "node:path";

async function main() {
  const url = process.env.DATABASE_URL;
  if (!url) {
    const { getDb } = await import("../src/db");
    await getDb(); // local database migrates itself on connect
    console.log("Local database is up to date (./.data/pglite).");
    return;
  }
  const { default: postgres } = await import("postgres");
  const { drizzle } = await import("drizzle-orm/postgres-js");
  const { migrate } = await import("drizzle-orm/postgres-js/migrator");
  const client = postgres(url, { prepare: false, max: 1 });
  await migrate(drizzle(client), { migrationsFolder: path.join(process.cwd(), "drizzle") });
  await client.end();
  console.log("Migrations applied.");
}

main().catch((err) => {
  console.error(err);
  process.exit(1);
});
