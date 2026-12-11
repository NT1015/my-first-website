import path from "node:path";
import type { PostgresJsDatabase } from "drizzle-orm/postgres-js";
import * as schema from "./schema";

export type Database = PostgresJsDatabase<typeof schema>;

type DbState = { promise?: Promise<Database> };
const globalForDb = globalThis as unknown as { __dbState?: DbState };
const state: DbState = (globalForDb.__dbState ??= {});

export const isLocalDatabase = !process.env.DATABASE_URL;

async function connectPostgres(url: string): Promise<Database> {
  const { default: postgres } = await import("postgres");
  const { drizzle } = await import("drizzle-orm/postgres-js");
  // `prepare: false` keeps the client compatible with Supabase's transaction pooler (PgBouncer).
  const client = postgres(url, { prepare: false, max: Number(process.env.DATABASE_POOL_SIZE ?? 5) });
  return drizzle(client, { schema });
}

async function connectLocal(): Promise<Database> {
  const { PGlite } = await import("@electric-sql/pglite");
  const { drizzle } = await import("drizzle-orm/pglite");
  const { migrate } = await import("drizzle-orm/pglite/migrator");
  const dataDir = process.env.PGLITE_DIR ?? path.join(process.cwd(), ".data", "pglite");
  const fs = await import("node:fs");
  fs.mkdirSync(dataDir, { recursive: true });
  const client = new PGlite(dataDir);
  const db = drizzle(client, { schema });
  await migrate(db, { migrationsFolder: path.join(process.cwd(), "drizzle") });
  const { ensureSeeded } = await import("./seed");
  await ensureSeeded(db as unknown as Database);
  return db as unknown as Database;
}

/**
 * Returns the shared database connection.
 * - With DATABASE_URL: PostgreSQL (e.g. Supabase). Run `npm run db:migrate && npm run db:seed` once.
 * - Without it: an embedded PostgreSQL (PGlite) in ./.data, migrated and seeded automatically.
 */
export function getDb(): Promise<Database> {
  if (!state.promise) {
    const url = process.env.DATABASE_URL;
    state.promise = (url ? connectPostgres(url) : connectLocal()).catch((err) => {
      state.promise = undefined;
      throw err;
    });
  }
  return state.promise;
}

export { schema };
