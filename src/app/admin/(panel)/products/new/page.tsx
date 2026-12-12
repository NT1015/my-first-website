import type { Metadata } from "next";
import { asc } from "drizzle-orm";
import { getDb, schema } from "@/db";
import { AdminHeader } from "@/components/admin/ui";
import { ProductForm } from "../product-form";
import { requireAccess } from "@/lib/auth/session";

export const metadata: Metadata = { title: "Yeni məhsul" };

export default async function NewProduct() {
  await requireAccess("products");
  const db = await getDb();
  const [categories, brands] = await Promise.all([
    db.select().from(schema.categories).orderBy(asc(schema.categories.sortOrder)),
    db.select().from(schema.brands).orderBy(asc(schema.brands.name)),
  ]);
  return (
    <>
      <AdminHeader title="Yeni məhsul" back={{ href: "/admin/products", label: "Məhsullar" }} />
      <ProductForm categories={categories} brands={brands} />
    </>
  );
}
