import { z } from "zod";

const localized = z.object({ az: z.string(), ru: z.string(), en: z.string() });

export const siteSettingsSchema = z.object({
  companyName: localized,
  /** Short wordmark shown in the header and footer. */
  brandMark: z.string().min(1).max(40),
  tagline: localized,
  phone: z.string(),
  phoneSecondary: z.string(),
  email: z.string(),
  /** International number, digits only, used for https://wa.me/ links. Empty hides WhatsApp. */
  whatsapp: z.string(),
  address: localized,
  hours: localized,
  mapLat: z.number().min(-90).max(90),
  mapLng: z.number().min(-180).max(180),
  socials: z.object({
    linkedin: z.string(),
    facebook: z.string(),
    instagram: z.string(),
    youtube: z.string(),
  }),
  /** Shows the "demo content" notice across the site. */
  demoMode: z.boolean(),
  services: z.object({
    installation: z.boolean(),
    maintenance: z.boolean(),
  }),
});

export type SiteSettings = z.infer<typeof siteSettingsSchema>;

export const SITE_SETTINGS_KEY = "site";

export const defaultSiteSettings: SiteSettings = {
  companyName: { az: "Demo Enerji", ru: "Демо Энерджи", en: "Demo Energy" },
  brandMark: "DEMO ENERJİ",
  tagline: {
    az: "Transformatorlar və sənaye elektrik avadanlıqları",
    ru: "Трансформаторы и промышленное электрооборудование",
    en: "Transformers and industrial electrical equipment",
  },
  phone: "+994 12 000 00 00",
  phoneSecondary: "",
  email: "info@example.com",
  whatsapp: "",
  address: {
    az: "Nümunə ünvan, Bakı, Azərbaycan",
    ru: "Пример адреса, Баку, Азербайджан",
    en: "Sample address, Baku, Azerbaijan",
  },
  hours: {
    az: "Bazar ertəsi – Cümə, 09:00 – 18:00",
    ru: "Понедельник – пятница, 09:00 – 18:00",
    en: "Monday – Friday, 09:00 – 18:00",
  },
  mapLat: 40.4093,
  mapLng: 49.8671,
  socials: { linkedin: "", facebook: "", instagram: "", youtube: "" },
  demoMode: true,
  services: { installation: false, maintenance: false },
};
