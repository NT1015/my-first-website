import type { Metadata } from "next";
import Link from "next/link";
import { asc, sql } from "drizzle-orm";
import { Plus } from "lucide-react";
import { getDb, schema } from "@/db";
import { AdminHeader, Badge, ResultNotice, Table, adminBtn } from "@/components/admin/ui";
import { requireAccess } from "@/lib/auth/session";

export const metadata: Metadata = { title: "Kateqoriyalar" };

export default async function CategoriesAdmin({ searchParams }: { searchParams: Promise<Record<string, string | string[] | undefined>> }) {
  await requireAccess("categories");
  const sp = await searchParams;
  const db = await getDb();
  const c = schema.categories;
  const rows = await db
    .select({ id: c.id, slug: c.slug, name: c.name, active: c.active, sortOrder: c.sortOrder, n: sql<number>`(select count(*)::int from products p where p.category_id = ${c.id})` })
    .from(c)
    .orderBy(asc(c.sortOrder), asc(c.id));
  return (
    <>
      <AdminHeader title="Kateqoriyalar" actions={<Link href="/admin/categories/new" className={adminBtn.primary}><Plus className="size-4" /> Yeni kateqoriya</Link>} />
      <ResultNotice sp={sp} errors={{ "in-use": "Kateqoriyada məhsullar var. Əvvəlcə məhsulları başqa kateqoriyaya keçirin." }} />
      <Table head={["Sıra", "Ad (AZ / RU / EN)", "Slug", "Məhsul", "Status", ""]} empty={!rows.length}>
        {rows.map((r) => (
          <tr key={r.id}>
            <td className="px-4 py-3 font-mono text-xs text-steel-500">{r.sortOrder}</td>
            <td className="px-4 py-3">
              <Link href={`/admin/categories/${r.id}`} className="font-medium text-navy-900 hover:text-volt-600">{r.name.az}</Link>
              <p className="text-xs text-steel-500">{r.name.ru} · {r.name.en}</p>
            </td>
            <td className="px-4 py-3 font-mono text-xs">{r.slug}</td>
            <td className="px-4 py-3">{r.n}</td>
            <td className="px-4 py-3">{r.active ? <Badge tone="green">Aktiv</Badge> : <Badge>Gizli</Badge>}</td>
            <td className="px-4 py-3 text-right"><Link href={`/admin/categories/${r.id}`} className={adminBtn.small}>Redaktə</Link></td>
          </tr>
        ))}
      </Table>
    </>
  );
}
