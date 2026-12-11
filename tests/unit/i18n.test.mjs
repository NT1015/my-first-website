// Checks that every language has exactly the same interface text keys and no empty strings.
import { test } from "node:test";
import assert from "node:assert/strict";
import { execFileSync } from "node:child_process";

test("dictionaries have identical keys and no empty values", () => {
  const out = execFileSync("npx", ["tsx", "-e", `
    import { baseDictionaries } from "./src/i18n/dictionaries";
    import { flattenDictionary } from "./src/i18n/flatten";
    const f = Object.fromEntries(Object.entries(baseDictionaries).map(([k, v]) => [k, flattenDictionary(v)]));
    console.log(JSON.stringify(f));
  `], { encoding: "utf8" });
  const flat = JSON.parse(out);
  const azKeys = Object.keys(flat.az).sort();
  for (const l of ["ru", "en"]) assert.deepEqual(Object.keys(flat[l]).sort(), azKeys, `${l} keys differ`);
  for (const l of ["az", "ru", "en"]) for (const [k, v] of Object.entries(flat[l])) assert.ok(String(v).trim(), `${l}.${k} empty`);
});

test("slugify transliterates Azerbaijani and Russian", () => {
  const out = execFileSync("npx", ["tsx", "-e", `
    import { slugify } from "./src/lib/slug";
    console.log(JSON.stringify([slugify("Güc transformatoru Şəki"), slugify("Силовой трансформатор 10/0.4"), slugify("  TMG--1000/10 ")]));
  `], { encoding: "utf8" });
  assert.deepEqual(JSON.parse(out), ["guc-transformatoru-sheki", "silovoy-transformator-10-0-4", "tmg-1000-10"]);
});

test("upload sniffing rejects disguised files", () => {
  const out = execFileSync("npx", ["tsx", "-e", `
    import { sniffMime } from "./src/lib/storage-sniff";
    const png = new Uint8Array([0x89,0x50,0x4e,0x47,0x0d,0x0a,0x1a,0x0a,0,0]);
    const pdf = new TextEncoder().encode("%PDF-1.7");
    const html = new TextEncoder().encode("<html>");
    console.log(JSON.stringify([sniffMime(png), sniffMime(pdf), sniffMime(html)]));
  `], { encoding: "utf8" });
  assert.deepEqual(JSON.parse(out), ["image/png", "application/pdf", null]);
});
