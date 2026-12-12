import "server-only";
import { cache } from "react";
import { getDb, schema } from "@/db";
import type { Locale } from "./config";
import { baseDictionaries, type Dictionary } from "./dictionaries";
import { applyOverrides } from "./flatten";

/** Interface texts for a locale: built-in dictionary merged with overrides edited in the admin panel. */
export const getDictionary = cache(async (locale: Locale): Promise<Dictionary> => {
  const base = baseDictionaries[locale];
  try {
    const db = await getDb();
    const rows = await db.select().from(schema.translations);
    const overrides: Record<string, string> = {};
    for (const row of rows) {
      const value = row[locale];
      if (value) overrides[row.key] = value;
    }
    return Object.keys(overrides).length ? applyOverrides(base, overrides) : base;
  } catch (err) {
    console.error("[i18n] could not load translation overrides", err);
    return base;
  }
});
