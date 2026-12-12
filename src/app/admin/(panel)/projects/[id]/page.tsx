import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { eq } from "drizzle-orm";
import { getDb, schema } from "@/db";
import { AdminForm } from "@/components/admin/admin-form";
import { Checkbox, FormSection, LocalizedField, LocalizedLinesField, TextField } from "@/components/admin/fields";
import { ImageListInput } from "@/components/admin/media-inputs";
import { ConfirmSubmit } from "@/components/admin/confirm-submit";
import { AdminHeader, adminBtn } from "@/components/admin/ui";
import { deleteProjectAction, saveProjectAction } from "@/lib/actions/admin";
import { requireAccess } from "@/lib/auth/session";

export const metadata: Metadata = { title: "Layihə" };

export default async function ProjectEdit({ params }: { params: Promise<{ id: string }> }) {
  await requireAccess("projects");
  const { id } = await params;
  const isNew = id === "new";
  const db = await getDb();
  const [project] = isNew ? [undefined] : await db.select().from(schema.projects).where(eq(schema.projects.id, Number(id) || 0));
  if (!isNew && !project) notFound();
  return (
    <>
      <AdminHeader
        title={project?.title.az ?? "Yeni layihə"}
        back={{ href: "/admin/projects", label: "Layihələr" }}
        actions={project && (
          <form action={deleteProjectAction}>
            <input type="hidden" name="id" value={project.id} />
            <ConfirmSubmit message="Layihə silinsin?" className={adminBtn.danger}>Sil</ConfirmSubmit>
          </form>
        )}
      />
      <AdminForm action={saveProjectAction}>
        {project && <input type="hidden" name="id" value={project.id} />}
        <FormSection title="Layihə">
          <LocalizedField label="Başlıq" name="title" value={project?.title} required />
          <TextField label="URL (slug)" name="slug" defaultValue={project?.slug} hint="Boş buraxsanız başlıqdan yaradılır." />
          <LocalizedField label="Qısa təsvir" name="summary" value={project?.summary} multiline rows={2} />
          <LocalizedField label="Ətraflı təsvir" name="description" value={project?.description} multiline rows={7} />
          <div className="grid gap-5 sm:grid-cols-2">
            <LocalizedField label="Məkan" name="location" value={project?.location} />
            <TextField label="Tarix" name="projectDate" defaultValue={project?.projectDate} placeholder="2025 və ya 2025-06" />
          </div>
          <LocalizedLinesField label="İstifadə olunan avadanlıqlar" name="equipment" value={project?.equipment ?? []} />
          <ImageListInput name="images" label="Fotolar" defaultValue={project?.images ?? []} />
        </FormSection>
        <FormSection title="Görünüş">
          <div className="grid gap-3 sm:grid-cols-3">
            <Checkbox label="Aktiv" name="active" defaultChecked={project?.active ?? true} />
            <Checkbox label="Demo layihə" name="isDemo" defaultChecked={project?.isDemo} hint="Saytda nümunə kimi işarələnir və axtarış sistemlərində indekslənmir." />
            <TextField label="Sıra nömrəsi" name="sortOrder" type="number" defaultValue={project?.sortOrder ?? 0} />
          </div>
        </FormSection>
      </AdminForm>
    </>
  );
}
