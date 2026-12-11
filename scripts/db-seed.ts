/** Seeds demo content, default settings and the first admin user (only where data is missing). */
async function main() {
  const { getDb } = await import("../src/db");
  const { ensureSeeded } = await import("../src/db/seed");
  const db = await getDb();
  await ensureSeeded(db, (m) => console.log(m));
  console.log("Seed complete.");
  process.exit(0);
}

main().catch((err) => {
  console.error(err);
  process.exit(1);
});
