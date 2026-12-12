import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { eq } from "drizzle-orm";
import { getDb, schema } from "@/db";
import { AdminForm } from "@/components/admin/admin-form";
import { Checkbox, FormSection, LocalizedField, TextField } from "@/components/admin/fields";
import { SingleFileInput } from "@/components/admin/media-inputs";
import { ConfirmSubmit } from "@/components/admin/confirm-submit";
import { AdminHeader, adminBtn } from "@/components/admin/ui";
import { deleteBannerAction, saveBannerAction } from "@/lib/actions/admin";
import { requireAccess } from "@/lib/auth/session";

export const metadata: Metadata = { title: "Banner" };

export default async function BannerEdit({ params }: { params: Promise<{ id: string }> }) {
  await requireAccess("banners");
  const { id } = await params;
  const isNew = id === "new";
  const db = await getDb();
  const [b] = isNew ? [undefined] : await db.select().from(schema.banners).where(eq(schema.banners.id, Number(id) || 0));
  if (!isNew && !b) notFound();
  return (
    <>
      <AdminHeader
        title={b?.title.az ?? "Yeni banner"}
        back={{ href: "/admin/banners", label: "Bannerlər" }}
        actions={b && (
          <form action={deleteBannerAction}>
            <input type="hidden" name="id" value={b.id} />
            <ConfirmSubmit message="Banner silinsin?" className={adminBtn.danger}>Sil</ConfirmSubmit>
          </form>
        )}
      />
      <AdminForm action={saveBannerAction}>
        {b && <input type="hidden" name="id" value={b.id} />}
        <FormSection title="Mətn">
          <LocalizedField label="Üst yazı" name="eyebrow" value={b?.eyebrow} />
          <LocalizedField label="Başlıq" name="title" value={b?.title} required />
          <LocalizedField label="Alt mətn" name="subtitle" value={b?.subtitle} multiline rows={3} />
        </FormSection>
        <FormSection title="Şəkil">
          <SingleFileInput name="image" label="Fon şəkli" kind="image" defaultValue={b?.image} hint="Ən azı 2000 px enində üfüqi foto tövsiyə olunur." />
        </FormSection>
        <FormSection title="Düymələr" description="Keçidlər dil prefiksi olmadan yazılır, məs.: /products, /contact, /products/category/power-transformers">
          <div className="grid gap-5 sm:grid-cols-2">
            <LocalizedField label="Əsas düymə mətni" name="primaryLabel" value={b?.primaryLabel} />
            <TextField label="Əsas düymə keçidi" name="primaryHref" defaultValue={b?.primaryHref ?? "/products"} />
            <LocalizedField label="İkinci düymə mətni" name="secondaryLabel" value={b?.secondaryLabel} />
            <TextField label="İkinci düymə keçidi" name="secondaryHref" defaultValue={b?.secondaryHref} hint="Boş buraxılsa, ikinci düymə göstərilmir." />
          </div>
        </FormSection>
        <FormSection title="Görünüş">
          <div className="grid gap-3 sm:grid-cols-2">
            <Checkbox label="Aktiv" name="active" defaultChecked={b?.active ?? true} />
            <TextField label="Sıra nömrəsi" name="sortOrder" type="number" defaultValue={b?.sortOrder ?? 0} />
          </div>
        </FormSection>
      </AdminForm>
    </>
  );
}
