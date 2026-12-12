import type { Metadata } from "next";
import Link from "next/link";
import { asc } from "drizzle-orm";
import { Plus } from "lucide-react";
import { getDb, schema } from "@/db";
import { AdminHeader, Badge, ResultNotice, Table, adminBtn, formatDate } from "@/components/admin/ui";
import { requireAccess } from "@/lib/auth/session";
import { ROLE_SHORT, isAdminRole } from "@/lib/auth/permissions";

export const metadata: Metadata = { title: "İstifadəçilər" };

const ERRORS = {
  self: "Öz hesabınızı silə bilməzsiniz.",
  "last-owner": "Ən azı bir aktiv əsas admin qalmalıdır.",
};

export default async function UsersAdmin({ searchParams }: { searchParams: Promise<Record<string, string | string[] | undefined>> }) {
  const me = await requireAccess("users");
  const sp = await searchParams;
  const db = await getDb();
  const u = schema.adminUsers;
  const rows = await db
    .select({ id: u.id, name: u.name, email: u.email, role: u.role, active: u.active, lastLoginAt: u.lastLoginAt })
    .from(u)
    .orderBy(asc(u.id));
  return (
    <>
      <AdminHeader
        title="İstifadəçilər"
        description="Admin panelə kimin girə biləcəyini və hansı bölmələri görəcəyini idarə edin."
        actions={<Link href="/admin/users/new" className={adminBtn.primary}><Plus className="size-4" /> Yeni istifadəçi</Link>}
      />
      <ResultNotice sp={sp} errors={ERRORS} />
      <Table head={["Ad", "E-mail", "Rol", "Status", "Son giriş", ""]} empty={!rows.length}>
        {rows.map((r) => (
          <tr key={r.id}>
            <td className="px-4 py-3">
              <Link href={`/admin/users/${r.id}`} className="font-medium text-navy-900 hover:text-volt-600">{r.name}</Link>
              {r.id === me.id && <span className="ml-2 text-xs text-steel-500">(siz)</span>}
            </td>
            <td className="px-4 py-3">{r.email}</td>
            <td className="px-4 py-3"><Badge tone={r.role === "owner" ? "navy" : "blue"}>{isAdminRole(r.role) ? ROLE_SHORT[r.role] : r.role}</Badge></td>
            <td className="px-4 py-3">{r.active ? <Badge tone="green">Aktiv</Badge> : <Badge>Deaktiv</Badge>}</td>
            <td className="px-4 py-3 text-steel-500">{r.lastLoginAt ? formatDate(r.lastLoginAt) : "—"}</td>
            <td className="px-4 py-3 text-right"><Link href={`/admin/users/${r.id}`} className={adminBtn.small}>Redaktə</Link></td>
          </tr>
        ))}
      </Table>
      <div className="mt-8 max-w-3xl space-y-2 text-sm text-steel-600">
        <p className="font-medium text-navy-900">Rollar</p>
        <ul className="list-disc space-y-1 pl-5">
          <li><b>Əsas admin</b>: hər şey, o cümlədən şirkət ayarları, tərcümələr və istifadəçilər.</li>
          <li><b>Redaktor</b>: məhsullar, kateqoriyalar, brendlər, layihələr, bannerlər, qiymət sorğuları və mesajlar.</li>
          <li><b>Satış</b>: yalnız qiymət sorğuları və mesajlar.</li>
          <li><b>Baxış</b>: hər şeyi görür (istifadəçilərdən başqa), heç nəyi dəyişə bilmir.</li>
        </ul>
      </div>
    </>
  );
}
