import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import { eq } from "drizzle-orm";
import { getDb, schema } from "@/db";
import { AdminForm } from "@/components/admin/admin-form";
import { SelectField, TextArea } from "@/components/admin/fields";
import { ConfirmSubmit } from "@/components/admin/confirm-submit";
import { AdminHeader, Badge, Panel, QUOTE_STATUS_LABELS, adminBtn, formatDate } from "@/components/admin/ui";
import { deleteQuoteAction, updateQuoteAction } from "@/lib/actions/admin";
import { localeNames } from "@/i18n/config";
import { isLocale } from "@/i18n/config";
import { requireAccess } from "@/lib/auth/session";

export const metadata: Metadata = { title: "Sorğu" };

export default async function QuoteDetail({ params }: { params: Promise<{ id: string }> }) {
  await requireAccess("quotes");
  const { id } = await params;
  const db = await getDb();
  const [q] = await db.select().from(schema.quoteRequests).where(eq(schema.quoteRequests.id, Number(id) || 0));
  if (!q) notFound();
  const [product] = q.productId ? await db.select().from(schema.products).where(eq(schema.products.id, q.productId)) : [];

  const rows: [string, React.ReactNode][] = [
    ["Ad və soyad", q.fullName],
    ["Şirkət", q.company || "—"],
    ["E-mail", <a key="e" href={`mailto:${q.email}`} className="text-volt-600 hover:underline">{q.email}</a>],
    ["Telefon", <a key="p" href={`tel:${q.phone.replace(/[^+\d]/g, "")}`} className="text-volt-600 hover:underline">{q.phone}</a>],
    ["Məhsul", product ? <Link key="m" href={`/admin/products/${product.id}`} className="text-volt-600 hover:underline">{q.productName}</Link> : q.productName],
    ["Miqdar", q.quantity],
    ["Sayt dili", isLocale(q.locale) ? localeNames[q.locale] : q.locale],
    ["Göndərilib", formatDate(q.createdAt)],
    ["Son dəyişiklik", formatDate(q.updatedAt)],
  ];

  return (
    <>
      <AdminHeader
        title={`Sorğu #${q.id}`}
        back={{ href: "/admin/quotes", label: "Qiymət sorğuları" }}
        actions={<Badge tone={QUOTE_STATUS_LABELS[q.status].tone}>{QUOTE_STATUS_LABELS[q.status].label}</Badge>}
      />
      <div className="grid gap-6 xl:grid-cols-[1fr_380px]">
        <div className="space-y-6">
          <Panel title="Müştəri və sorğu">
            <dl className="divide-y divide-steel-100">
              {rows.map(([k, v]) => (
                <div key={k} className="grid gap-1 py-2.5 sm:grid-cols-[180px_1fr]">
                  <dt className="text-sm text-steel-500">{k}</dt>
                  <dd className="text-sm text-steel-900">{v}</dd>
                </div>
              ))}
            </dl>
          </Panel>
          <Panel title="Əlavə qeyd (müştəri)">
            <p className="text-sm whitespace-pre-wrap text-steel-800">{q.note || "—"}</p>
          </Panel>
        </div>
        <div className="space-y-6">
          <Panel title="Status və daxili qeyd">
            <AdminForm action={updateQuoteAction} submitLabel="Yenilə" successMessage="Sorğu yeniləndi.">
              <input type="hidden" name="id" value={q.id} />
              <div className="grid gap-4">
                <SelectField label="Status" name="status" defaultValue={q.status} options={Object.entries(QUOTE_STATUS_LABELS).map(([value, v]) => ({ value, label: v.label }))} />
                <TextArea label="Daxili qeyd" name="adminNote" defaultValue={q.adminNote} rows={5} hint="Yalnız admin paneldə görünür." />
              </div>
            </AdminForm>
          </Panel>
          <form action={deleteQuoteAction}>
            <input type="hidden" name="id" value={q.id} />
            <ConfirmSubmit message="Bu sorğu silinsin?" className={adminBtn.danger}>Sorğunu sil</ConfirmSubmit>
          </form>
        </div>
      </div>
    </>
  );
}
