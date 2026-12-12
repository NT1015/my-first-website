/** Utilities to address nested dictionary entries by dotted keys (e.g. "home.hero.title", "about.directions.items.0"). */

export function flattenDictionary(obj: unknown, prefix = "", out: Record<string, string> = {}): Record<string, string> {
  if (typeof obj === "string") {
    out[prefix] = obj;
  } else if (Array.isArray(obj)) {
    obj.forEach((v, i) => flattenDictionary(v, prefix ? `${prefix}.${i}` : String(i), out));
  } else if (obj && typeof obj === "object") {
    for (const [k, v] of Object.entries(obj)) flattenDictionary(v, prefix ? `${prefix}.${k}` : k, out);
  }
  return out;
}

/** Returns a deep copy of `base` with the given dotted-key overrides applied (only to keys that exist). */
export function applyOverrides<T>(base: T, overrides: Record<string, string>): T {
  const copy = structuredClone(base);
  for (const [key, value] of Object.entries(overrides)) {
    if (!value) continue;
    const parts = key.split(".");
    let node: unknown = copy;
    for (let i = 0; i < parts.length - 1; i++) {
      if (node === null || typeof node !== "object") break;
      node = (node as Record<string, unknown>)[parts[i]];
    }
    const last = parts[parts.length - 1];
    if (node && typeof node === "object" && typeof (node as Record<string, unknown>)[last] === "string") {
      (node as Record<string, unknown>)[last] = value;
    }
  }
  return copy;
}
