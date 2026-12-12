import type { Metadata } from "next";
import { desc } from "drizzle-orm";
import { getDb, schema } from "@/db";
import { ConfirmSubmit } from "@/components/admin/confirm-submit";
import { AdminHeader, Badge, MESSAGE_STATUS_LABELS, ResultNotice, adminBtn, formatDate } from "@/components/admin/ui";
import { deleteMessageAction, setMessageStatusAction } from "@/lib/actions/admin";
import { requireAccess } from "@/lib/auth/session";

export const metadata: Metadata = { title: "Mesajlar" };

export default async function MessagesPage({ searchParams }: { searchParams: Promise<Record<string, string | string[] | undefined>> }) {
  await requireAccess("messages");
  const sp = await searchParams;
  const db = await getDb();
  const rows = await db.select().from(schema.contactMessages).orderBy(desc(schema.contactMessages.createdAt)).limit(300);
  return (
    <>
      <AdminHeader title="Mesajlar" description="Əlaqə formundan göndərilən mesajlar." />
      <ResultNotice sp={sp} />
      {rows.length === 0 && <p className="border border-steel-200 bg-white px-5 py-10 text-center text-sm text-steel-500">Hələ mesaj yoxdur.</p>}
      <ul className="space-y-4">
        {rows.map((m) => (
          <li key={m.id} className={`border bg-white p-5 ${m.status === "new" ? "border-volt-500" : "border-steel-200"}`}>
            <div className="flex flex-wrap items-start justify-between gap-3">
              <div>
                <p className="font-medium text-navy-900">{m.subject}</p>
                <p className="mt-0.5 text-sm text-steel-500">
                  {m.fullName} · <a href={`mailto:${m.email}`} className="text-volt-600 hover:underline">{m.email}</a>
                  {m.phone && <> · {m.phone}</>} · {formatDate(m.createdAt)} · {m.locale.toUpperCase()}
                </p>
              </div>
              <Badge tone={MESSAGE_STATUS_LABELS[m.status].tone}>{MESSAGE_STATUS_LABELS[m.status].label}</Badge>
            </div>
            <p className="mt-4 text-sm whitespace-pre-wrap text-steel-800">{m.message}</p>
            <div className="mt-4 flex flex-wrap gap-2">
              {m.status !== "read" && (
                <form action={setMessageStatusAction}>
                  <input type="hidden" name="id" value={m.id} />
                  <input type="hidden" name="status" value="read" />
                  <button className={adminBtn.small}>Oxunmuş et</button>
                </form>
              )}
              {m.status !== "archived" && (
                <form action={setMessageStatusAction}>
                  <input type="hidden" name="id" value={m.id} />
                  <input type="hidden" name="status" value="archived" />
                  <button className={adminBtn.small}>Arxivə at</button>
                </form>
              )}
              <form action={deleteMessageAction}>
                <input type="hidden" name="id" value={m.id} />
                <ConfirmSubmit message="Mesaj silinsin?" className={`${adminBtn.small} text-red-700`}>Sil</ConfirmSubmit>
              </form>
            </div>
          </li>
        ))}
      </ul>
    </>
  );
}
