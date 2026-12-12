import type { Metadata } from "next";
import Link from "next/link";
import { desc, eq, ilike, or, and, type SQL } from "drizzle-orm";
import { Download } from "lucide-react";
import { getDb, schema } from "@/db";
import type { QuoteStatus } from "@/db/schema";
import { AdminHeader, Badge, QUOTE_STATUS_LABELS, ResultNotice, Table, adminBtn, formatDate } from "@/components/admin/ui";
import { requireAccess } from "@/lib/auth/session";

export const metadata: Metadata = { title: "Qiymət sorğuları" };

type Props = { searchParams: Promise<Record<string, string | string[] | undefined>> };

export default async function QuotesPage({ searchParams }: Props) {
  await requireAccess("quotes");
  const sp = await searchParams;
  const status = typeof sp.status === "string" && sp.status in QUOTE_STATUS_LABELS ? (sp.status as QuoteStatus) : undefined;
  const q = typeof sp.q === "string" ? sp.q.trim().slice(0, 100) : "";
  const db = await getDb();
  const t = schema.quoteRequests;
  const conds: SQL[] = [];
  if (status) conds.push(eq(t.status, status));
  if (q) {
    const pat = `%${q.replace(/[\\%_]/g, (m) => `\\${m}`)}%`;
    conds.push(or(ilike(t.fullName, pat), ilike(t.company, pat), ilike(t.email, pat), ilike(t.productName, pat), ilike(t.phone, pat))!);
  }
  const rows = await db.select().from(t).where(conds.length ? and(...conds) : undefined).orderBy(desc(t.createdAt)).limit(500);

  return (
    <>
      <AdminHeader
        title="Qiymət sorğuları"
        description="Saytdakı formlardan daxil olan sorğular."
        actions={<a href={`/api/admin/quotes.csv${status ? `?status=${status}` : ""}`} className={adminBtn.secondary}><Download className="size-4" /> CSV</a>}
      />
      <ResultNotice sp={sp} />
      <form className="mb-5 flex flex-wrap gap-2" method="get">
        <input name="q" defaultValue={q} placeholder="Ad, şirkət, e-mail, məhsul..." className="field-input h-10 max-w-xs py-0 text-sm" aria-label="Axtarış" />
        <select name="status" defaultValue={status ?? ""} className="field-input h-10 w-auto py-0 text-sm" aria-label="Status">
          <option value="">Bütün statuslar</option>
          {Object.entries(QUOTE_STATUS_LABELS).map(([k, v]) => <option key={k} value={k}>{v.label}</option>)}
        </select>
        <button className={adminBtn.secondary}>Filtrlə</button>
        {(q || status) && <Link href="/admin/quotes" className="inline-flex h-10 items-center px-2 text-sm text-steel-500 hover:text-navy-900">Sıfırla</Link>}
      </form>
      <Table head={["#", "Müştəri", "Məhsul", "Miqdar", "Tarix", "Status", ""]} empty={!rows.length}>
        {rows.map((r) => (
          <tr key={r.id} className={r.status === "new" ? "bg-volt-50/40" : ""}>
            <td className="px-4 py-3 font-mono text-xs text-steel-500">{r.id}</td>
            <td className="px-4 py-3">
              <p className="font-medium text-navy-900">{r.fullName}</p>
              <p className="text-xs text-steel-500">{[r.company, r.email].filter(Boolean).join(" · ")}</p>
            </td>
            <td className="max-w-[260px] truncate px-4 py-3">{r.productName}</td>
            <td className="px-4 py-3">{r.quantity}</td>
            <td className="px-4 py-3 whitespace-nowrap text-steel-500">{formatDate(r.createdAt)}</td>
            <td className="px-4 py-3"><Badge tone={QUOTE_STATUS_LABELS[r.status].tone}>{QUOTE_STATUS_LABELS[r.status].label}</Badge></td>
            <td className="px-4 py-3 text-right"><Link href={`/admin/quotes/${r.id}`} className={adminBtn.small}>Aç</Link></td>
          </tr>
        ))}
      </Table>
    </>
  );
}
