import type { Metadata } from "next";
import Link from "next/link";
import { asc, sql } from "drizzle-orm";
import { Plus } from "lucide-react";
import { getDb, schema } from "@/db";
import { AdminHeader, Badge, ResultNotice, Table, adminBtn } from "@/components/admin/ui";
import { requireAccess } from "@/lib/auth/session";

export const metadata: Metadata = { title: "Brendlər" };

export default async function BrandsAdmin({ searchParams }: { searchParams: Promise<Record<string, string | string[] | undefined>> }) {
  await requireAccess("brands");
  const sp = await searchParams;
  const db = await getDb();
  const b = schema.brands;
  const rows = await db
    .select({ id: b.id, name: b.name, slug: b.slug, country: b.country, active: b.active, isDemo: b.isDemo, n: sql<number>`(select count(*)::int from products p where p.brand_id = ${b.id})` })
    .from(b)
    .orderBy(asc(b.name));
  return (
    <>
      <AdminHeader title="Brendlər" actions={<Link href="/admin/brands/new" className={adminBtn.primary}><Plus className="size-4" /> Yeni brend</Link>} />
      <ResultNotice sp={sp} />
      <Table head={["Ad", "Slug", "Ölkə", "Məhsul", "Status", ""]} empty={!rows.length}>
        {rows.map((r) => (
          <tr key={r.id}>
            <td className="px-4 py-3"><Link href={`/admin/brands/${r.id}`} className="font-medium text-navy-900 hover:text-volt-600">{r.name}</Link></td>
            <td className="px-4 py-3 font-mono text-xs">{r.slug}</td>
            <td className="px-4 py-3">{r.country ?? "—"}</td>
            <td className="px-4 py-3">{r.n}</td>
            <td className="space-x-1 px-4 py-3">{r.active ? <Badge tone="green">Aktiv</Badge> : <Badge>Gizli</Badge>}{r.isDemo && <Badge tone="amber">Demo</Badge>}</td>
            <td className="px-4 py-3 text-right"><Link href={`/admin/brands/${r.id}`} className={adminBtn.small}>Redaktə</Link></td>
          </tr>
        ))}
      </Table>
    </>
  );
}
