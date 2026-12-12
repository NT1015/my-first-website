import type { SiteSettings } from "./site-settings";

export const SERVICE_KEYS = ["transformerSupply", "equipmentSupply", "consulting", "engineering", "installation", "maintenance"] as const;
export type ServiceKey = (typeof SERVICE_KEYS)[number];

/** Installation and maintenance are shown only when enabled in the admin settings. */
export function activeServices(settings: SiteSettings): ServiceKey[] {
  return SERVICE_KEYS.filter((k) => {
    if (k === "installation") return settings.services.installation;
    if (k === "maintenance") return settings.services.maintenance;
    return true;
  });
}
