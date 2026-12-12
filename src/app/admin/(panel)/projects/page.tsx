import type { Metadata } from "next";
import Link from "next/link";
import { asc } from "drizzle-orm";
import { Plus } from "lucide-react";
import { getDb, schema } from "@/db";
import { AdminHeader, Badge, ResultNotice, Table, adminBtn } from "@/components/admin/ui";
import { requireAccess } from "@/lib/auth/session";

export const metadata: Metadata = { title: "Layihələr" };

export default async function ProjectsAdmin({ searchParams }: { searchParams: Promise<Record<string, string | string[] | undefined>> }) {
  await requireAccess("projects");
  const sp = await searchParams;
  const db = await getDb();
  const rows = await db.select().from(schema.projects).orderBy(asc(schema.projects.sortOrder), asc(schema.projects.id));
  return (
    <>
      <AdminHeader title="Layihələr" description="Yalnız real, icazəli layihələri dərc edin. Nümunə layihələr “Demo” kimi işarələnir." actions={<Link href="/admin/projects/new" className={adminBtn.primary}><Plus className="size-4" /> Yeni layihə</Link>} />
      <ResultNotice sp={sp} />
      <Table head={["Başlıq", "Məkan", "Tarix", "Status", ""]} empty={!rows.length}>
        {rows.map((r) => (
          <tr key={r.id}>
            <td className="px-4 py-3"><Link href={`/admin/projects/${r.id}`} className="font-medium text-navy-900 hover:text-volt-600">{r.title.az}</Link></td>
            <td className="px-4 py-3">{r.location.az}</td>
            <td className="px-4 py-3">{r.projectDate ?? "—"}</td>
            <td className="space-x-1 px-4 py-3">{r.active ? <Badge tone="green">Aktiv</Badge> : <Badge>Gizli</Badge>}{r.isDemo && <Badge tone="amber">Demo</Badge>}</td>
            <td className="px-4 py-3 text-right"><Link href={`/admin/projects/${r.id}`} className={adminBtn.small}>Redaktə</Link></td>
          </tr>
        ))}
      </Table>
    </>
  );
}
