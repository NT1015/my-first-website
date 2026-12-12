import type { Locale } from "../config";
import az, { type Dictionary } from "./az";
import en from "./en";
import ru from "./ru";

export type { Dictionary };
export const baseDictionaries: Record<Locale, Dictionary> = { az, ru, en };
