import type { Metadata } from "next";
import Link from "next/link";
import { asc, desc } from "drizzle-orm";
import { Plus } from "lucide-react";
import { getDb, schema } from "@/db";
import { AdminHeader, Badge, ResultNotice, adminBtn } from "@/components/admin/ui";
import { requireAccess } from "@/lib/auth/session";

export const metadata: Metadata = { title: "Ana səhifə bannerləri" };

export default async function BannersAdmin({ searchParams }: { searchParams: Promise<Record<string, string | string[] | undefined>> }) {
  await requireAccess("banners");
  const sp = await searchParams;
  const db = await getDb();
  const rows = await db.select().from(schema.banners).orderBy(asc(schema.banners.sortOrder), desc(schema.banners.id));
  const firstActive = rows.find((r) => r.active)?.id;
  return (
    <>
      <AdminHeader title="Ana səhifə bannerləri" description="Ana səhifənin hero bölməsində sıra nömrəsi ən kiçik olan aktiv banner göstərilir." actions={<Link href="/admin/banners/new" className={adminBtn.primary}><Plus className="size-4" /> Yeni banner</Link>} />
      <ResultNotice sp={sp} />
      <ul className="grid gap-4 md:grid-cols-2">
        {rows.map((b) => (
          <li key={b.id} className="border border-steel-200 bg-white">
            <div className="relative aspect-[16/6] bg-navy-900">
              {/* eslint-disable-next-line @next/next/no-img-element */}
              <img src={b.image} alt="" className="size-full object-cover opacity-60" />
              <p className="absolute inset-x-4 bottom-3 text-lg font-semibold text-white">{b.title.az}</p>
            </div>
            <div className="flex items-center justify-between p-4">
              <span className="space-x-1">
                {b.id === firstActive && <Badge tone="blue">Hazırda göstərilir</Badge>}
                {b.active ? <Badge tone="green">Aktiv</Badge> : <Badge>Gizli</Badge>}
              </span>
              <Link href={`/admin/banners/${b.id}`} className={adminBtn.small}>Redaktə</Link>
            </div>
          </li>
        ))}
      </ul>
      {!rows.length && <p className="text-sm text-steel-500">Banner yoxdur: ana səhifədə standart hero mətni göstərilir.</p>}
    </>
  );
}
