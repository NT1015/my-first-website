import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { eq } from "drizzle-orm";
import { getDb, schema } from "@/db";
import { AdminForm } from "@/components/admin/admin-form";
import { Checkbox, FormSection, LocalizedField, TextField } from "@/components/admin/fields";
import { SingleFileInput } from "@/components/admin/media-inputs";
import { ConfirmSubmit } from "@/components/admin/confirm-submit";
import { AdminHeader, adminBtn } from "@/components/admin/ui";
import { deleteCategoryAction, saveCategoryAction } from "@/lib/actions/admin";
import { requireAccess } from "@/lib/auth/session";

export const metadata: Metadata = { title: "Kateqoriya" };

export default async function CategoryEdit({ params }: { params: Promise<{ id: string }> }) {
  await requireAccess("categories");
  const { id } = await params;
  const isNew = id === "new";
  const db = await getDb();
  const [cat] = isNew ? [undefined] : await db.select().from(schema.categories).where(eq(schema.categories.id, Number(id) || 0));
  if (!isNew && !cat) notFound();
  return (
    <>
      <AdminHeader
        title={cat ? cat.name.az : "Yeni kateqoriya"}
        back={{ href: "/admin/categories", label: "Kateqoriyalar" }}
        actions={cat && (
          <form action={deleteCategoryAction}>
            <input type="hidden" name="id" value={cat.id} />
            <ConfirmSubmit message="Kateqoriya silinsin?" className={adminBtn.danger}>Sil</ConfirmSubmit>
          </form>
        )}
      />
      <AdminForm action={saveCategoryAction}>
        {cat && <input type="hidden" name="id" value={cat.id} />}
        <FormSection title="Kateqoriya">
          <LocalizedField label="Ad" name="name" value={cat?.name} required />
          <LocalizedField label="Təsvir" name="description" value={cat?.description} multiline rows={3} />
          <TextField label="URL (slug)" name="slug" defaultValue={cat?.slug} hint="Boş buraxsanız addan yaradılır." />
          <SingleFileInput name="image" label="Şəkil" kind="image" defaultValue={cat?.image} />
          <div className="grid gap-3 sm:grid-cols-2">
            <TextField label="Sıra nömrəsi" name="sortOrder" type="number" defaultValue={cat?.sortOrder ?? 0} />
            <div className="self-end"><Checkbox label="Aktiv" name="active" defaultChecked={cat?.active ?? true} /></div>
          </div>
        </FormSection>
      </AdminForm>
    </>
  );
}
