import { randomBytes } from "node:crypto";
import fs from "node:fs";
import path from "node:path";
import bcrypt from "bcryptjs";
import { eq, sql } from "drizzle-orm";
import type { Database } from "./index";
import * as schema from "./schema";
import { seedBanner, seedBrands, seedCategories, seedProducts, seedProjects } from "./seed-data";
import { defaultSiteSettings, SITE_SETTINGS_KEY } from "@/lib/site-settings";

/** Inserts the demo catalog if the database is empty. Safe to call repeatedly. */
export async function ensureSeeded(db: Database, log: (msg: string) => void = () => {}) {
  const [{ count }] = await db.select({ count: sql<number>`count(*)::int` }).from(schema.categories);
  if (count === 0) {
    log("Seeding demo catalog...");
    await db.transaction(async (tx) => {
      const cats = await tx
        .insert(schema.categories)
        .values(seedCategories.map((c, i) => ({ ...c, sortOrder: i })))
        .returning();
      const brands = await tx
        .insert(schema.brands)
        .values(seedBrands.map((b) => ({ ...b, isDemo: true })))
        .returning();
      const catId = new Map(cats.map((c) => [c.slug, c.id]));
      const brandId = new Map(brands.map((b) => [b.slug, b.id]));
      await tx.insert(schema.products).values(
        seedProducts.map((p, i) => {
          const { category, brand, ...rest } = p;
          const cid = catId.get(category);
          if (!cid) throw new Error(`Unknown category ${category}`);
          return { ...rest, categoryId: cid, brandId: brandId.get(brand) ?? null, isDemo: true, sortOrder: i };
        }),
      );
      await tx.insert(schema.projects).values(seedProjects.map((p, i) => ({ ...p, isDemo: true, sortOrder: i })));
      await tx.insert(schema.banners).values(seedBanner);
    });
  }

  await db
    .insert(schema.settings)
    .values({ key: SITE_SETTINGS_KEY, value: defaultSiteSettings })
    .onConflictDoNothing();

  await ensureAdmin(db, log);
}

async function ensureAdmin(db: Database, log: (msg: string) => void) {
  const existing = await db.select({ id: schema.adminUsers.id }).from(schema.adminUsers).limit(1);
  if (existing.length) return;

  const email = (process.env.ADMIN_EMAIL || "admin@example.com").trim().toLowerCase();
  let password = process.env.ADMIN_PASSWORD;
  let generated = false;
  if (!password) {
    password = randomBytes(9).toString("base64url");
    generated = true;
  }
  if (password.length < 10 && !generated) {
    throw new Error("ADMIN_PASSWORD must be at least 10 characters long.");
  }
  const passwordHash = await bcrypt.hash(password, 12);
  const dup = await db.select().from(schema.adminUsers).where(eq(schema.adminUsers.email, email));
  if (dup.length) return;
  await db.insert(schema.adminUsers).values({ email, name: "Administrator", passwordHash });

  if (generated) {
    const file = path.join(process.cwd(), ".data", "ADMIN_CREDENTIALS.txt");
    fs.mkdirSync(path.dirname(file), { recursive: true });
    fs.writeFileSync(file, `Admin panel: /admin\nEmail: ${email}\nPassword: ${password}\n`, { mode: 0o600 });
    console.warn(`[seed] Created admin ${email}. Generated password saved to ${file}. Change it after first login.`);
  } else {
    log(`Created admin user ${email}.`);
  }
}
