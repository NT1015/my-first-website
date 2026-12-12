"use server";

import bcrypt from "bcryptjs";
import { eq, sql } from "drizzle-orm";
import { redirect } from "next/navigation";
import { revalidatePath } from "next/cache";
import { z } from "zod";
import { getDb, schema } from "@/db";
import type { Localized, MessageStatus, QuoteStatus, SpecRow } from "@/db/schema";
import { baseDictionaries } from "@/i18n/dictionaries";
import { flattenDictionary } from "@/i18n/flatten";
import { allowedAdmin, createSession, destroySession, requireAdmin } from "@/lib/auth/session";
import { clientIp, rateLimit } from "@/lib/rate-limit";
import { SITE_SETTINGS_KEY, siteSettingsSchema } from "@/lib/site-settings";
import { SLUG_RE, slugify } from "@/lib/slug";
import { isAdminRole } from "@/lib/auth/permissions";
import { bool, int, json, localized, localizedLines, num, optStr, safeUrl, str, type AdminFormState } from "@/lib/admin/form-data";

const { products, categories, brands, projects, banners, quoteRequests, contactMessages, settings, translations, adminUsers } = schema;

const NO_ACCESS: AdminFormState = { error: "Bu əməliyyat üçün icazəniz yoxdur." };

function refresh() {
  revalidatePath("/", "layout");
}

function isUniqueViolation(err: unknown) {
  const e = err as { code?: string; cause?: { code?: string } };
  return e?.code === "23505" || e?.cause?.code === "23505";
}
function isFkViolation(err: unknown) {
  const e = err as { code?: string; cause?: { code?: string } };
  return e?.code === "23503" || e?.cause?.code === "23503";
}

function requireAz(value: Localized, label: string, errors: Record<string, string>, key: string) {
  if (!value.az) errors[key] = `${label}: Azərbaycan dilində mətn məcburidir.`;
}

function cleanSlug(raw: string, fallbackSource: string) {
  return raw ? raw.toLowerCase() : slugify(fallbackSource);
}

/* ------------------------------------------------------------------ auth */

let dummy: Promise<string> | null = null;
function dummyHash() {
  dummy ??= bcrypt.hash("timing-equaliser", 12);
  return dummy;
}

export async function loginAction(_prev: AdminFormState, fd: FormData): Promise<AdminFormState> {
  const ip = await clientIp();
  if (!rateLimit(`login:${ip}`, 8, 15 * 60 * 1000)) {
    return { error: "Çox sayda uğursuz cəhd. 15 dəqiqə sonra yenidən cəhd edin." };
  }
  const email = str(fd, "email", 200).toLowerCase();
  const password = str(fd, "password", 200);
  if (!email || !password) return { error: "E-mail və şifrəni daxil edin." };

  const db = await getDb();
  const [user] = await db.select().from(adminUsers).where(eq(adminUsers.email, email)).limit(1);
  // Compare against a dummy hash when the user is unknown to keep timing similar.
  const hash = user?.passwordHash ?? (await dummyHash());
  const ok = await bcrypt.compare(password, hash);
  if (!user || !ok || !user.active) return { error: "E-mail və ya şifrə yanlışdır." };

  await db.update(adminUsers).set({ lastLoginAt: new Date() }).where(eq(adminUsers.id, user.id));
  await createSession(user);
  redirect("/admin");
}

export async function logoutAction() {
  await destroySession();
  redirect("/admin/login");
}

export async function changePasswordAction(_prev: AdminFormState, fd: FormData): Promise<AdminFormState> {
  const admin = await requireAdmin();
  const current = str(fd, "current", 200);
  const next = str(fd, "next", 200);
  const confirm = str(fd, "confirm", 200);
  if (next.length < 10) return { error: "Yeni şifrə ən azı 10 simvol olmalıdır." };
  if (next !== confirm) return { error: "Yeni şifrə və təkrarı eyni deyil." };
  const db = await getDb();
  const [user] = await db.select().from(adminUsers).where(eq(adminUsers.id, admin.id));
  if (!user || !(await bcrypt.compare(current, user.passwordHash))) return { error: "Cari şifrə yanlışdır." };
  const passwordHash = await bcrypt.hash(next, 12);
  const [updated] = await db
    .update(adminUsers)
    .set({ passwordHash, sessionVersion: user.sessionVersion + 1 })
    .where(eq(adminUsers.id, user.id))
    .returning();
  await createSession(updated); // other sessions become invalid
  return { ok: true };
}

export async function updateProfileAction(_prev: AdminFormState, fd: FormData): Promise<AdminFormState> {
  const admin = await requireAdmin();
  const name = str(fd, "name", 120);
  const email = str(fd, "email", 200).toLowerCase();
  if (!name) return { error: "Ad məcburidir." };
  if (!z.string().email().safeParse(email).success) return { error: "Düzgün e-mail daxil edin." };
  const db = await getDb();
  try {
    await db.update(adminUsers).set({ name, email }).where(eq(adminUsers.id, admin.id));
  } catch (err) {
    if (isUniqueViolation(err)) return { error: "Bu e-mail artıq istifadə olunur." };
    throw err;
  }
  return { ok: true };
}

/* ------------------------------------------------------------------ products */

export async function saveProductAction(_prev: AdminFormState, fd: FormData): Promise<AdminFormState> {
  if (!(await allowedAdmin("products"))) return NO_ACCESS;
  const id = int(fd, "id", 0);
  const errors: Record<string, string> = {};

  const model = str(fd, "model", 120);
  const name = localized(fd, "name", 300);
  const slug = cleanSlug(str(fd, "slug", 120), `${model} ${name.az}`);
  const categoryId = int(fd, "categoryId", 0);
  const brandId = int(fd, "brandId", 0) || null;

  if (!model) errors.model = "Model məcburidir.";
  requireAz(name, "Ad", errors, "name");
  if (!SLUG_RE.test(slug)) errors.slug = "Slug yalnız kiçik latın hərfləri, rəqəm və tire ola bilər.";
  if (!categoryId) errors.categoryId = "Kateqoriya seçin.";

  const specsRaw = json<SpecRow[]>(fd, "specs", []);
  const specs = Array.isArray(specsRaw)
    ? specsRaw
        .filter((r) => r && typeof r.value === "string" && r.label && (r.label.az || r.label.ru || r.label.en))
        .map((r) => ({
          label: { az: String(r.label.az ?? "").slice(0, 200), ru: String(r.label.ru ?? "").slice(0, 200), en: String(r.label.en ?? "").slice(0, 200) },
          value: r.value.slice(0, 300),
        }))
        .slice(0, 80)
    : [];
  const images = json<string[]>(fd, "images", [])
    .map((u) => safeUrl(String(u)))
    .filter((u): u is string => !!u)
    .slice(0, 20);
  const datasheetUrl = safeUrl(optStr(fd, "datasheetUrl", 1000));
  const price = num(fd, "price");
  if (price !== null && price < 0) errors.price = "Qiymət mənfi ola bilməz.";

  if (Object.keys(errors).length) return { error: "Formda xətalar var.", fieldErrors: errors };

  const values = {
    slug,
    model,
    sku: optStr(fd, "sku", 120),
    categoryId,
    brandId,
    name,
    summary: localized(fd, "summary", 600),
    description: localized(fd, "description", 10000),
    applications: localized(fd, "applications", 3000),
    keyFeatures: localizedLines(fd, "keyFeatures").slice(0, 20),
    specs,
    images,
    datasheetUrl,
    powerKva: num(fd, "powerKva"),
    voltageKv: num(fd, "voltageKv"),
    cooling: optStr(fd, "cooling", 40),
    phases: num(fd, "phases") === null ? null : int(fd, "phases"),
    price,
    currency: (str(fd, "currency", 3) || "AZN").toUpperCase(),
    showPrice: bool(fd, "showPrice"),
    featured: bool(fd, "featured"),
    active: bool(fd, "active"),
    isDemo: bool(fd, "isDemo"),
    sortOrder: int(fd, "sortOrder", 0),
    updatedAt: new Date(),
  };

  const db = await getDb();
  try {
    if (id) await db.update(products).set(values).where(eq(products.id, id));
    else await db.insert(products).values(values);
  } catch (err) {
    if (isUniqueViolation(err)) return { error: "Bu slug artıq başqa məhsulda istifadə olunur.", fieldErrors: { slug: "Slug unikal olmalıdır." } };
    throw err;
  }
  refresh();
  redirect("/admin/products?saved=1");
}

export async function deleteProductAction(fd: FormData) {
  if (!(await allowedAdmin("products"))) redirect("/admin?denied=1");
  const id = int(fd, "id", 0);
  if (id) {
    const db = await getDb();
    await db.delete(products).where(eq(products.id, id));
    refresh();
  }
  redirect("/admin/products?deleted=1");
}

export async function toggleProductAction(fd: FormData) {
  if (!(await allowedAdmin("products"))) redirect("/admin?denied=1");
  const id = int(fd, "id", 0);
  const field = str(fd, "field");
  if (!id || (field !== "active" && field !== "featured")) return;
  const db = await getDb();
  const col = field === "active" ? products.active : products.featured;
  await db.update(products).set({ [field]: sql`not ${col}` }).where(eq(products.id, id));
  refresh();
}

/* ------------------------------------------------------------------ categories */

export async function saveCategoryAction(_prev: AdminFormState, fd: FormData): Promise<AdminFormState> {
  if (!(await allowedAdmin("categories"))) return NO_ACCESS;
  const id = int(fd, "id", 0);
  const name = localized(fd, "name", 200);
  const slug = cleanSlug(str(fd, "slug", 120), name.en || name.az);
  const errors: Record<string, string> = {};
  requireAz(name, "Ad", errors, "name");
  if (!SLUG_RE.test(slug)) errors.slug = "Slug yalnız kiçik latın hərfləri, rəqəm və tire ola bilər.";
  if (Object.keys(errors).length) return { error: "Formda xətalar var.", fieldErrors: errors };
  const values = {
    slug,
    name,
    description: localized(fd, "description", 1000),
    image: safeUrl(optStr(fd, "image", 1000)),
    sortOrder: int(fd, "sortOrder", 0),
    active: bool(fd, "active"),
  };
  const db = await getDb();
  try {
    if (id) await db.update(categories).set(values).where(eq(categories.id, id));
    else await db.insert(categories).values(values);
  } catch (err) {
    if (isUniqueViolation(err)) return { error: "Bu slug artıq istifadə olunur.", fieldErrors: { slug: "Slug unikal olmalıdır." } };
    throw err;
  }
  refresh();
  redirect("/admin/categories?saved=1");
}

export async function deleteCategoryAction(fd: FormData) {
  if (!(await allowedAdmin("categories"))) redirect("/admin?denied=1");
  const id = int(fd, "id", 0);
  const db = await getDb();
  try {
    await db.delete(categories).where(eq(categories.id, id));
  } catch (err) {
    if (isFkViolation(err)) redirect("/admin/categories?error=in-use");
    throw err;
  }
  refresh();
  redirect("/admin/categories?deleted=1");
}

/* ------------------------------------------------------------------ brands */

export async function saveBrandAction(_prev: AdminFormState, fd: FormData): Promise<AdminFormState> {
  if (!(await allowedAdmin("brands"))) return NO_ACCESS;
  const id = int(fd, "id", 0);
  const name = str(fd, "name", 120);
  const slug = cleanSlug(str(fd, "slug", 120), name);
  const errors: Record<string, string> = {};
  if (!name) errors.name = "Ad məcburidir.";
  if (!SLUG_RE.test(slug)) errors.slug = "Slug yalnız kiçik latın hərfləri, rəqəm və tire ola bilər.";
  if (Object.keys(errors).length) return { error: "Formda xətalar var.", fieldErrors: errors };
  const values = {
    slug,
    name,
    country: optStr(fd, "country", 80),
    website: safeUrl(optStr(fd, "website", 300)),
    logo: safeUrl(optStr(fd, "logo", 1000)),
    active: bool(fd, "active"),
    isDemo: bool(fd, "isDemo"),
  };
  const db = await getDb();
  try {
    if (id) await db.update(brands).set(values).where(eq(brands.id, id));
    else await db.insert(brands).values(values);
  } catch (err) {
    if (isUniqueViolation(err)) return { error: "Bu slug artıq istifadə olunur.", fieldErrors: { slug: "Slug unikal olmalıdır." } };
    throw err;
  }
  refresh();
  redirect("/admin/brands?saved=1");
}

export async function deleteBrandAction(fd: FormData) {
  if (!(await allowedAdmin("brands"))) redirect("/admin?denied=1");
  const id = int(fd, "id", 0);
  const db = await getDb();
  await db.delete(brands).where(eq(brands.id, id)); // products keep working, brand is set to null
  refresh();
  redirect("/admin/brands?deleted=1");
}

/* ------------------------------------------------------------------ projects */

export async function saveProjectAction(_prev: AdminFormState, fd: FormData): Promise<AdminFormState> {
  if (!(await allowedAdmin("projects"))) return NO_ACCESS;
  const id = int(fd, "id", 0);
  const title = localized(fd, "title", 300);
  const slug = cleanSlug(str(fd, "slug", 120), title.en || title.az);
  const errors: Record<string, string> = {};
  requireAz(title, "Başlıq", errors, "title");
  if (!SLUG_RE.test(slug)) errors.slug = "Slug yalnız kiçik latın hərfləri, rəqəm və tire ola bilər.";
  if (Object.keys(errors).length) return { error: "Formda xətalar var.", fieldErrors: errors };
  const values = {
    slug,
    title,
    summary: localized(fd, "summary", 600),
    description: localized(fd, "description", 10000),
    location: localized(fd, "location", 200),
    equipment: localizedLines(fd, "equipment").slice(0, 30),
    projectDate: optStr(fd, "projectDate", 40),
    images: json<string[]>(fd, "images", [])
      .map((u) => safeUrl(String(u)))
      .filter((u): u is string => !!u)
      .slice(0, 20),
    isDemo: bool(fd, "isDemo"),
    active: bool(fd, "active"),
    sortOrder: int(fd, "sortOrder", 0),
  };
  const db = await getDb();
  try {
    if (id) await db.update(projects).set(values).where(eq(projects.id, id));
    else await db.insert(projects).values(values);
  } catch (err) {
    if (isUniqueViolation(err)) return { error: "Bu slug artıq istifadə olunur.", fieldErrors: { slug: "Slug unikal olmalıdır." } };
    throw err;
  }
  refresh();
  redirect("/admin/projects?saved=1");
}

export async function deleteProjectAction(fd: FormData) {
  if (!(await allowedAdmin("projects"))) redirect("/admin?denied=1");
  const db = await getDb();
  await db.delete(projects).where(eq(projects.id, int(fd, "id", 0)));
  refresh();
  redirect("/admin/projects?deleted=1");
}

/* ------------------------------------------------------------------ banners */

export async function saveBannerAction(_prev: AdminFormState, fd: FormData): Promise<AdminFormState> {
  if (!(await allowedAdmin("banners"))) return NO_ACCESS;
  const id = int(fd, "id", 0);
  const title = localized(fd, "title", 200);
  const image = safeUrl(str(fd, "image", 1000));
  const primaryHref = str(fd, "primaryHref", 300);
  const secondaryHref = str(fd, "secondaryHref", 300);
  const errors: Record<string, string> = {};
  requireAz(title, "Başlıq", errors, "title");
  if (!image) errors.image = "Şəkil məcburidir.";
  const pathOk = (p: string) => /^\/[a-z0-9/_?=&.-]*$/i.test(p);
  if (!pathOk(primaryHref)) errors.primaryHref = "Keçid “/products” kimi daxili yol olmalıdır.";
  if (secondaryHref && !pathOk(secondaryHref)) errors.secondaryHref = "Keçid “/contact” kimi daxili yol olmalıdır.";
  if (Object.keys(errors).length) return { error: "Formda xətalar var.", fieldErrors: errors };
  const secondaryLabel = localized(fd, "secondaryLabel", 80);
  const values = {
    eyebrow: localized(fd, "eyebrow", 160),
    title,
    subtitle: localized(fd, "subtitle", 600),
    image: image!,
    primaryLabel: localized(fd, "primaryLabel", 80),
    primaryHref,
    secondaryLabel: secondaryHref ? secondaryLabel : null,
    secondaryHref: secondaryHref || null,
    active: bool(fd, "active"),
    sortOrder: int(fd, "sortOrder", 0),
  };
  const db = await getDb();
  if (id) await db.update(banners).set(values).where(eq(banners.id, id));
  else await db.insert(banners).values(values);
  refresh();
  redirect("/admin/banners?saved=1");
}

export async function deleteBannerAction(fd: FormData) {
  if (!(await allowedAdmin("banners"))) redirect("/admin?denied=1");
  const db = await getDb();
  await db.delete(banners).where(eq(banners.id, int(fd, "id", 0)));
  refresh();
  redirect("/admin/banners?deleted=1");
}

/* ------------------------------------------------------------------ quotes & messages */

const QUOTE_STATUSES: QuoteStatus[] = ["new", "in_progress", "quoted", "won", "closed"];

export async function updateQuoteAction(_prev: AdminFormState, fd: FormData): Promise<AdminFormState> {
  if (!(await allowedAdmin("quotes"))) return NO_ACCESS;
  const id = int(fd, "id", 0);
  const status = str(fd, "status") as QuoteStatus;
  if (!QUOTE_STATUSES.includes(status)) return { error: "Yanlış status." };
  const db = await getDb();
  await db
    .update(quoteRequests)
    .set({ status, adminNote: optStr(fd, "adminNote", 4000), updatedAt: new Date() })
    .where(eq(quoteRequests.id, id));
  revalidatePath("/admin", "layout");
  return { ok: true };
}

export async function deleteQuoteAction(fd: FormData) {
  if (!(await allowedAdmin("quotes"))) redirect("/admin?denied=1");
  const db = await getDb();
  await db.delete(quoteRequests).where(eq(quoteRequests.id, int(fd, "id", 0)));
  redirect("/admin/quotes?deleted=1");
}

export async function setMessageStatusAction(fd: FormData) {
  if (!(await allowedAdmin("messages"))) redirect("/admin?denied=1");
  const status = str(fd, "status") as MessageStatus;
  if (!["new", "read", "archived"].includes(status)) return;
  const db = await getDb();
  await db.update(contactMessages).set({ status }).where(eq(contactMessages.id, int(fd, "id", 0)));
  revalidatePath("/admin", "layout");
}

export async function deleteMessageAction(fd: FormData) {
  if (!(await allowedAdmin("messages"))) redirect("/admin?denied=1");
  const db = await getDb();
  await db.delete(contactMessages).where(eq(contactMessages.id, int(fd, "id", 0)));
  redirect("/admin/messages?deleted=1");
}

/* ------------------------------------------------------------------ settings */

export async function saveSettingsAction(_prev: AdminFormState, fd: FormData): Promise<AdminFormState> {
  if (!(await allowedAdmin("settings"))) return NO_ACCESS;
  const social = (k: string) => {
    const v = str(fd, `socials.${k}`, 300);
    return v && safeUrl(v)?.startsWith("https://") ? v : "";
  };
  const candidate = {
    companyName: localized(fd, "companyName", 120),
    brandMark: str(fd, "brandMark", 40),
    tagline: localized(fd, "tagline", 200),
    phone: str(fd, "phone", 40),
    phoneSecondary: str(fd, "phoneSecondary", 40),
    email: str(fd, "email", 160),
    whatsapp: str(fd, "whatsapp", 30).replace(/[^\d]/g, ""),
    address: localized(fd, "address", 300),
    hours: localized(fd, "hours", 200),
    mapLat: num(fd, "mapLat") ?? 40.4093,
    mapLng: num(fd, "mapLng") ?? 49.8671,
    socials: { linkedin: social("linkedin"), facebook: social("facebook"), instagram: social("instagram"), youtube: social("youtube") },
    demoMode: bool(fd, "demoMode"),
    services: { installation: bool(fd, "services.installation"), maintenance: bool(fd, "services.maintenance") },
  };
  const errors: Record<string, string> = {};
  if (!candidate.companyName.az) errors.companyName = "Şirkət adı (AZ) məcburidir.";
  if (!candidate.brandMark) errors.brandMark = "Loqo mətni məcburidir.";
  if (!candidate.phone) errors.phone = "Telefon məcburidir.";
  if (!z.string().email().safeParse(candidate.email).success) errors.email = "Düzgün e-mail daxil edin.";
  const parsed = siteSettingsSchema.safeParse(candidate);
  if (!parsed.success) errors.form = "Dəyərləri yoxlayın (koordinatlar düzgün olmalıdır).";
  if (Object.keys(errors).length) return { error: "Formda xətalar var.", fieldErrors: errors };

  const db = await getDb();
  await db
    .insert(settings)
    .values({ key: SITE_SETTINGS_KEY, value: parsed.data! })
    .onConflictDoUpdate({ target: settings.key, set: { value: parsed.data!, updatedAt: new Date() } });
  refresh();
  return { ok: true };
}

/* ------------------------------------------------------------------ interface translations */

export async function saveTranslationsAction(_prev: AdminFormState, fd: FormData): Promise<AdminFormState> {
  if (!(await allowedAdmin("translations"))) return NO_ACCESS;
  const section = str(fd, "section", 60);
  const defaults = {
    az: flattenDictionary(baseDictionaries.az),
    ru: flattenDictionary(baseDictionaries.ru),
    en: flattenDictionary(baseDictionaries.en),
  };
  const keys = Object.keys(defaults.az).filter((k) => k.split(".")[0] === section);
  if (!keys.length) return { error: "Bölmə tapılmadı." };

  const db = await getDb();
  for (const key of keys) {
    const row: { az: string | null; ru: string | null; en: string | null } = { az: null, ru: null, en: null };
    for (const l of ["az", "ru", "en"] as const) {
      const v = str(fd, `${key}::${l}`, 4000);
      row[l] = v && v !== defaults[l][key] ? v : null;
    }
    if (!row.az && !row.ru && !row.en) {
      await db.delete(translations).where(eq(translations.key, key));
    } else {
      await db
        .insert(translations)
        .values({ key, ...row })
        .onConflictDoUpdate({ target: translations.key, set: { ...row, updatedAt: new Date() } });
    }
  }
  refresh();
  return { ok: true };
}

export async function resetTranslationsAction(fd: FormData) {
  if (!(await allowedAdmin("translations"))) redirect("/admin?denied=1");
  const section = str(fd, "section", 60);
  const db = await getDb();
  await db.delete(translations).where(sql`${translations.key} like ${section + ".%"}`);
  refresh();
  redirect(`/admin/translations?section=${encodeURIComponent(section)}&reset=1`);
}


/* ------------------------------------------------------------------ users (owner only) */

async function activeOwnerCount(excludeId: number) {
  const db = await getDb();
  const [row] = await db
    .select({ n: sql<number>`count(*)::int` })
    .from(adminUsers)
    .where(sql`${adminUsers.role} = 'owner' and ${adminUsers.active} = true and ${adminUsers.id} <> ${excludeId}`);
  return row?.n ?? 0;
}

export async function saveUserAction(_prev: AdminFormState, fd: FormData): Promise<AdminFormState> {
  const me = await allowedAdmin("users");
  if (!me) return NO_ACCESS;
  const id = int(fd, "id", 0);
  const name = str(fd, "name", 120);
  const email = str(fd, "email", 200).toLowerCase();
  const role = str(fd, "role", 20);
  const active = bool(fd, "active");
  const password = str(fd, "password", 200);

  const errors: Record<string, string> = {};
  if (!name) errors.name = "Ad məcburidir.";
  if (!z.string().email().safeParse(email).success) errors.email = "Düzgün e-mail daxil edin.";
  if (!isAdminRole(role)) errors.role = "Rolu seçin.";
  if (!id && password.length < 10) errors.password = "Şifrə ən azı 10 simvol olmalıdır.";
  if (id && password && password.length < 10) errors.password = "Yeni şifrə ən azı 10 simvol olmalıdır.";
  if (Object.keys(errors).length) return { error: "Formada səhvlər var.", fieldErrors: errors };

  const db = await getDb();
  try {
    if (!id) {
      const passwordHash = await bcrypt.hash(password, 12);
      await db.insert(adminUsers).values({ name, email, role, active, passwordHash });
    } else {
      const [user] = await db.select().from(adminUsers).where(eq(adminUsers.id, id));
      if (!user) return { error: "İstifadəçi tapılmadı." };
      if (id === me.id && (role !== user.role || !active)) {
        return { error: "Öz rolunuzu dəyişə və ya hesabınızı deaktiv edə bilməzsiniz." };
      }
      const losesOwner = user.role === "owner" && user.active && (role !== "owner" || !active);
      if (losesOwner && (await activeOwnerCount(id)) === 0) {
        return { error: "Ən azı bir aktiv əsas admin qalmalıdır." };
      }
      const changes: Partial<typeof adminUsers.$inferInsert> = { name, email, role, active };
      // Role, status or password changes sign the user out everywhere.
      if (role !== user.role || active !== user.active || password) changes.sessionVersion = user.sessionVersion + 1;
      if (password) changes.passwordHash = await bcrypt.hash(password, 12);
      await db.update(adminUsers).set(changes).where(eq(adminUsers.id, id));
    }
  } catch (err) {
    if (isUniqueViolation(err)) return { error: "Bu e-mail artıq istifadə olunur.", fieldErrors: { email: "Bu e-mail artıq istifadə olunur." } };
    throw err;
  }
  redirect("/admin/users?saved=1");
}

export async function deleteUserAction(fd: FormData) {
  const me = await allowedAdmin("users");
  if (!me) redirect("/admin?denied=1");
  const id = int(fd, "id", 0);
  if (!id || id === me.id) redirect("/admin/users?error=self");
  const db = await getDb();
  const [user] = await db.select().from(adminUsers).where(eq(adminUsers.id, id));
  if (!user) redirect("/admin/users");
  if (user.role === "owner" && user.active && (await activeOwnerCount(id)) === 0) redirect("/admin/users?error=last-owner");
  await db.delete(adminUsers).where(eq(adminUsers.id, id));
  redirect("/admin/users?deleted=1");
}
