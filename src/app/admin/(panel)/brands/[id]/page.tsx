import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { eq } from "drizzle-orm";
import { getDb, schema } from "@/db";
import { AdminForm } from "@/components/admin/admin-form";
import { Checkbox, FormSection, TextField } from "@/components/admin/fields";
import { SingleFileInput } from "@/components/admin/media-inputs";
import { ConfirmSubmit } from "@/components/admin/confirm-submit";
import { AdminHeader, adminBtn } from "@/components/admin/ui";
import { deleteBrandAction, saveBrandAction } from "@/lib/actions/admin";
import { requireAccess } from "@/lib/auth/session";

export const metadata: Metadata = { title: "Brend" };

export default async function BrandEdit({ params }: { params: Promise<{ id: string }> }) {
  await requireAccess("brands");
  const { id } = await params;
  const isNew = id === "new";
  const db = await getDb();
  const [brand] = isNew ? [undefined] : await db.select().from(schema.brands).where(eq(schema.brands.id, Number(id) || 0));
  if (!isNew && !brand) notFound();
  return (
    <>
      <AdminHeader
        title={brand?.name ?? "Yeni brend"}
        back={{ href: "/admin/brands", label: "Brendlər" }}
        actions={brand && (
          <form action={deleteBrandAction}>
            <input type="hidden" name="id" value={brand.id} />
            <ConfirmSubmit message="Brend silinsin? Məhsullar qalacaq, brend sahəsi boşalacaq." className={adminBtn.danger}>Sil</ConfirmSubmit>
          </form>
        )}
      />
      <AdminForm action={saveBrandAction}>
        {brand && <input type="hidden" name="id" value={brand.id} />}
        <FormSection title="Brend">
          <div className="grid gap-5 sm:grid-cols-2">
            <TextField label="Ad" name="name" defaultValue={brand?.name} required />
            <TextField label="URL (slug)" name="slug" defaultValue={brand?.slug} hint="Boş buraxsanız addan yaradılır." />
            <TextField label="Ölkə" name="country" defaultValue={brand?.country} />
            <TextField label="Veb sayt" name="website" defaultValue={brand?.website} placeholder="https://" />
          </div>
          <SingleFileInput name="logo" label="Loqo" kind="image" defaultValue={brand?.logo} hint="Yalnız rəsmi distribyutor/razılaşma olduqda brend loqosundan istifadə edin." />
          <div className="grid gap-3 sm:grid-cols-2">
            <Checkbox label="Aktiv" name="active" defaultChecked={brand?.active ?? true} />
            <Checkbox label="Demo brend" name="isDemo" defaultChecked={brand?.isDemo} />
          </div>
        </FormSection>
      </AdminForm>
    </>
  );
}
