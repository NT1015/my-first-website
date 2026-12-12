/** Admin roles and what each one may see and change. Shared by server code and the sidebar. */

export const ADMIN_ROLES = ["owner", "editor", "sales", "viewer"] as const;
export type AdminRole = (typeof ADMIN_ROLES)[number];

export const ADMIN_SECTIONS = [
  "dashboard",
  "quotes",
  "messages",
  "products",
  "categories",
  "brands",
  "projects",
  "banners",
  "translations",
  "settings",
  "users",
] as const;
export type AdminSection = (typeof ADMIN_SECTIONS)[number];
export type AccessMode = "view" | "edit";

const CONTENT: AdminSection[] = ["products", "categories", "brands", "projects", "banners"];
const INBOX: AdminSection[] = ["quotes", "messages"];
const ALL_BUT_USERS = ADMIN_SECTIONS.filter((s) => s !== "users");

const MATRIX: Record<AdminRole, { view: readonly AdminSection[]; edit: readonly AdminSection[] }> = {
  owner: { view: ADMIN_SECTIONS, edit: ADMIN_SECTIONS },
  editor: { view: ["dashboard", ...INBOX, ...CONTENT], edit: [...INBOX, ...CONTENT] },
  sales: { view: ["dashboard", ...INBOX], edit: INBOX },
  viewer: { view: ALL_BUT_USERS, edit: [] },
};

export const ROLE_LABELS: Record<AdminRole, string> = {
  owner: "Əsas admin (tam icazə)",
  editor: "Redaktor (məzmun və sorğular)",
  sales: "Satış (yalnız sorğular və mesajlar)",
  viewer: "Yalnız baxış",
};

export const ROLE_SHORT: Record<AdminRole, string> = {
  owner: "Əsas admin",
  editor: "Redaktor",
  sales: "Satış",
  viewer: "Baxış",
};

export function isAdminRole(v: unknown): v is AdminRole {
  return typeof v === "string" && (ADMIN_ROLES as readonly string[]).includes(v);
}

export function can(role: string | null | undefined, section: AdminSection, mode: AccessMode = "view"): boolean {
  if (!isAdminRole(role)) return false;
  return MATRIX[role][mode].includes(section);
}

/** Uploads are used by every content form. */
export function canUpload(role: string | null | undefined): boolean {
  return CONTENT.some((s) => can(role, s, "edit")) || can(role, "settings", "edit");
}
