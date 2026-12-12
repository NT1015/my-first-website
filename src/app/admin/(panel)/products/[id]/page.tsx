import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { asc, eq } from "drizzle-orm";
import { getDb, schema } from "@/db";
import { ConfirmSubmit } from "@/components/admin/confirm-submit";
import { AdminHeader, adminBtn } from "@/components/admin/ui";
import { deleteProductAction } from "@/lib/actions/admin";
import { ProductForm } from "../product-form";
import { requireAccess } from "@/lib/auth/session";

export const metadata: Metadata = { title: "Məhsulu redaktə et" };

export default async function EditProduct({ params }: { params: Promise<{ id: string }> }) {
  await requireAccess("products");
  const { id } = await params;
  const db = await getDb();
  const [product] = await db.select().from(schema.products).where(eq(schema.products.id, Number(id) || 0));
  if (!product) notFound();
  const [categories, brands] = await Promise.all([
    db.select().from(schema.categories).orderBy(asc(schema.categories.sortOrder)),
    db.select().from(schema.brands).orderBy(asc(schema.brands.name)),
  ]);
  return (
    <>
      <AdminHeader
        title={product.model}
        description={product.name.az}
        back={{ href: "/admin/products", label: "Məhsullar" }}
        actions={
          <>
            <a href={`/az/products/${product.slug}`} target="_blank" rel="noopener" className={adminBtn.secondary}>Saytda bax</a>
            <form action={deleteProductAction}>
              <input type="hidden" name="id" value={product.id} />
              <ConfirmSubmit message="Məhsul silinsin? Bu əməliyyat geri qaytarılmır." className={adminBtn.danger}>Sil</ConfirmSubmit>
            </form>
          </>
        }
      />
      <ProductForm product={product} categories={categories} brands={brands} />
    </>
  );
}
