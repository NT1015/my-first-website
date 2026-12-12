import {
  boolean,
  doublePrecision,
  index,
  integer,
  jsonb,
  numeric,
  pgEnum,
  pgTable,
  serial,
  text,
  timestamp,
  uniqueIndex,
} from "drizzle-orm/pg-core";

/** Text stored in all three site languages. */
export type Localized = { az: string; ru: string; en: string };

/** One row of a product's technical specification table. */
export type SpecRow = { label: Localized; value: string };

export const quoteStatus = pgEnum("quote_status", ["new", "in_progress", "quoted", "won", "closed"]);
export const messageStatus = pgEnum("message_status", ["new", "read", "archived"]);

export const categories = pgTable("categories", {
  id: serial("id").primaryKey(),
  slug: text("slug").notNull().unique(),
  name: jsonb("name").$type<Localized>().notNull(),
  description: jsonb("description").$type<Localized>().notNull(),
  image: text("image"),
  sortOrder: integer("sort_order").notNull().default(0),
  active: boolean("active").notNull().default(true),
  createdAt: timestamp("created_at", { withTimezone: true }).notNull().defaultNow(),
});

export const brands = pgTable("brands", {
  id: serial("id").primaryKey(),
  slug: text("slug").notNull().unique(),
  name: text("name").notNull(),
  country: text("country"),
  logo: text("logo"),
  website: text("website"),
  isDemo: boolean("is_demo").notNull().default(false),
  active: boolean("active").notNull().default(true),
  createdAt: timestamp("created_at", { withTimezone: true }).notNull().defaultNow(),
});

export const products = pgTable(
  "products",
  {
    id: serial("id").primaryKey(),
    slug: text("slug").notNull().unique(),
    model: text("model").notNull(),
    sku: text("sku"),
    categoryId: integer("category_id")
      .notNull()
      .references(() => categories.id, { onDelete: "restrict" }),
    brandId: integer("brand_id").references(() => brands.id, { onDelete: "set null" }),
    name: jsonb("name").$type<Localized>().notNull(),
    summary: jsonb("summary").$type<Localized>().notNull(),
    description: jsonb("description").$type<Localized>().notNull(),
    applications: jsonb("applications").$type<Localized>().notNull(),
    keyFeatures: jsonb("key_features").$type<Localized[]>().notNull().default([]),
    specs: jsonb("specs").$type<SpecRow[]>().notNull().default([]),
    images: jsonb("images").$type<string[]>().notNull().default([]),
    datasheetUrl: text("datasheet_url"),
    /** Filterable technical parameters. */
    powerKva: doublePrecision("power_kva"),
    voltageKv: doublePrecision("voltage_kv"),
    cooling: text("cooling"),
    phases: integer("phases"),
    price: numeric("price", { precision: 14, scale: 2, mode: "number" }),
    currency: text("currency").notNull().default("AZN"),
    showPrice: boolean("show_price").notNull().default(false),
    featured: boolean("featured").notNull().default(false),
    active: boolean("active").notNull().default(true),
    isDemo: boolean("is_demo").notNull().default(false),
    sortOrder: integer("sort_order").notNull().default(0),
    createdAt: timestamp("created_at", { withTimezone: true }).notNull().defaultNow(),
    updatedAt: timestamp("updated_at", { withTimezone: true }).notNull().defaultNow(),
  },
  (t) => [
    index("products_category_idx").on(t.categoryId),
    index("products_brand_idx").on(t.brandId),
    index("products_active_idx").on(t.active),
  ],
);

export const quoteRequests = pgTable(
  "quote_requests",
  {
    id: serial("id").primaryKey(),
    fullName: text("full_name").notNull(),
    company: text("company"),
    email: text("email").notNull(),
    phone: text("phone").notNull(),
    productId: integer("product_id").references(() => products.id, { onDelete: "set null" }),
    productName: text("product_name").notNull(),
    quantity: integer("quantity").notNull(),
    note: text("note"),
    locale: text("locale").notNull(),
    status: quoteStatus("status").notNull().default("new"),
    adminNote: text("admin_note"),
    createdAt: timestamp("created_at", { withTimezone: true }).notNull().defaultNow(),
    updatedAt: timestamp("updated_at", { withTimezone: true }).notNull().defaultNow(),
  },
  (t) => [index("quote_requests_status_idx").on(t.status)],
);

export const contactMessages = pgTable("contact_messages", {
  id: serial("id").primaryKey(),
  fullName: text("full_name").notNull(),
  email: text("email").notNull(),
  phone: text("phone"),
  subject: text("subject").notNull(),
  message: text("message").notNull(),
  locale: text("locale").notNull(),
  status: messageStatus("status").notNull().default("new"),
  createdAt: timestamp("created_at", { withTimezone: true }).notNull().defaultNow(),
});

export const projects = pgTable("projects", {
  id: serial("id").primaryKey(),
  slug: text("slug").notNull().unique(),
  title: jsonb("title").$type<Localized>().notNull(),
  summary: jsonb("summary").$type<Localized>().notNull(),
  description: jsonb("description").$type<Localized>().notNull(),
  location: jsonb("location").$type<Localized>().notNull(),
  equipment: jsonb("equipment").$type<Localized[]>().notNull().default([]),
  /** Free-form date, e.g. "2025" or "2025-06". */
  projectDate: text("project_date"),
  images: jsonb("images").$type<string[]>().notNull().default([]),
  isDemo: boolean("is_demo").notNull().default(false),
  active: boolean("active").notNull().default(true),
  sortOrder: integer("sort_order").notNull().default(0),
  createdAt: timestamp("created_at", { withTimezone: true }).notNull().defaultNow(),
});

export const banners = pgTable("banners", {
  id: serial("id").primaryKey(),
  eyebrow: jsonb("eyebrow").$type<Localized>().notNull(),
  title: jsonb("title").$type<Localized>().notNull(),
  subtitle: jsonb("subtitle").$type<Localized>().notNull(),
  image: text("image").notNull(),
  primaryLabel: jsonb("primary_label").$type<Localized>().notNull(),
  primaryHref: text("primary_href").notNull(),
  secondaryLabel: jsonb("secondary_label").$type<Localized>(),
  secondaryHref: text("secondary_href"),
  active: boolean("active").notNull().default(true),
  sortOrder: integer("sort_order").notNull().default(0),
  createdAt: timestamp("created_at", { withTimezone: true }).notNull().defaultNow(),
});

/** Key/value site settings (company profile, contact details, service toggles). */
export const settings = pgTable("settings", {
  key: text("key").primaryKey(),
  value: jsonb("value").notNull(),
  updatedAt: timestamp("updated_at", { withTimezone: true }).notNull().defaultNow(),
});

/** Admin overrides for interface texts. Missing keys fall back to the built-in dictionaries. */
export const translations = pgTable("translations", {
  key: text("key").primaryKey(),
  az: text("az"),
  ru: text("ru"),
  en: text("en"),
  updatedAt: timestamp("updated_at", { withTimezone: true }).notNull().defaultNow(),
});

export const adminUsers = pgTable(
  "admin_users",
  {
    id: serial("id").primaryKey(),
    email: text("email").notNull(),
    name: text("name").notNull(),
    passwordHash: text("password_hash").notNull(),
    /** See src/lib/auth/permissions.ts. Existing accounts become owners. */
    role: text("role").notNull().default("owner"),
    active: boolean("active").notNull().default(true),
    /** Incremented to invalidate existing sessions (e.g. after a password change). */
    sessionVersion: integer("session_version").notNull().default(1),
    lastLoginAt: timestamp("last_login_at", { withTimezone: true }),
    createdAt: timestamp("created_at", { withTimezone: true }).notNull().defaultNow(),
  },
  (t) => [uniqueIndex("admin_users_email_idx").on(t.email)],
);

export type Category = typeof categories.$inferSelect;
export type Brand = typeof brands.$inferSelect;
export type Product = typeof products.$inferSelect;
export type QuoteRequest = typeof quoteRequests.$inferSelect;
export type ContactMessage = typeof contactMessages.$inferSelect;
export type Project = typeof projects.$inferSelect;
export type Banner = typeof banners.$inferSelect;
export type AdminUser = typeof adminUsers.$inferSelect;
export type QuoteStatus = (typeof quoteStatus.enumValues)[number];
export type MessageStatus = (typeof messageStatus.enumValues)[number];
