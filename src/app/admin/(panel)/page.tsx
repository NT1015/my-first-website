import type { Metadata } from "next";
import Link from "next/link";
import { count, desc, eq } from "drizzle-orm";
import { getDb, schema } from "@/db";
import { AdminHeader, Badge, Notice, Panel, QUOTE_STATUS_LABELS, formatDate } from "@/components/admin/ui";
import { isLocalDatabase } from "@/db";
import { getSiteSettings } from "@/lib/queries";
import { requireAccess } from "@/lib/auth/session";
import { can, type AdminSection } from "@/lib/auth/permissions";

export const metadata: Metadata = { title: "İdarə paneli" };

export default async function Dashboard({ searchParams }: { searchParams: Promise<Record<string, string | string[] | undefined>> }) {
  const admin = await requireAccess("dashboard");
  const sp = await searchParams;
  const db = await getDb();
  const [[products], [categories], [projects], [newQuotes], [allQuotes], [newMessages], latest, settings] = await Promise.all([
    db.select({ n: count() }).from(schema.products),
    db.select({ n: count() }).from(schema.categories),
    db.select({ n: count() }).from(schema.projects),
    db.select({ n: count() }).from(schema.quoteRequests).where(eq(schema.quoteRequests.status, "new")),
    db.select({ n: count() }).from(schema.quoteRequests),
    db.select({ n: count() }).from(schema.contactMessages).where(eq(schema.contactMessages.status, "new")),
    db.select().from(schema.quoteRequests).orderBy(desc(schema.quoteRequests.createdAt)).limit(6),
    getSiteSettings(),
  ]);
  const allStats: { label: string; value: number; href: string; section: AdminSection; highlight?: boolean }[] = [
    { label: "Yeni qiymət sorğuları", value: newQuotes.n, href: "/admin/quotes?status=new", section: "quotes", highlight: newQuotes.n > 0 },
    { label: "Bütün sorğular", value: allQuotes.n, href: "/admin/quotes", section: "quotes" },
    { label: "Yeni mesajlar", value: newMessages.n, href: "/admin/messages", section: "messages", highlight: newMessages.n > 0 },
    { label: "Məhsullar", value: products.n, href: "/admin/products", section: "products" },
    { label: "Kateqoriyalar", value: categories.n, href: "/admin/categories", section: "categories" },
    { label: "Layihələr", value: projects.n, href: "/admin/projects", section: "projects" },
  ];
  const canSettings = can(admin.role, "settings", "edit");
  const stats = allStats.filter((s) => can(admin.role, s.section));

  return (
    <>
      <AdminHeader title="İdarə paneli" description="Saytın məzmunu və daxil olan sorğular üzrə ümumi baxış." />
      {sp.denied && <Notice tone="error">Bu bölmə və ya əməliyyat üçün icazəniz yoxdur.</Notice>}
      {((settings.demoMode && canSettings) || isLocalDatabase) && (
        <div className="mb-6 space-y-2">
          {settings.demoMode && canSettings && (
            <p className="border-l-2 border-amber-500 bg-amber-50 px-4 py-3 text-sm text-amber-900">
              Demo rejimi aktivdir: saytda “demo məzmun” bildirişi göstərilir. Real şirkət məlumatlarını{" "}
              <Link href="/admin/settings" className="underline">Şirkət və əlaqə</Link> bölməsində daxil edib bu rejimi söndürün, demo məhsul və layihələri real məlumatlarla əvəz edin.
            </p>
          )}
          {isLocalDatabase && (
            <p className="border-l-2 border-volt-500 bg-volt-50 px-4 py-3 text-sm text-navy-900">
              Lokal verilənlər bazası istifadə olunur (./.data). İstehsal mühiti üçün DATABASE_URL ilə PostgreSQL/Supabase qoşun.
            </p>
          )}
        </div>
      )}
      <ul className="grid gap-4 sm:grid-cols-2 xl:grid-cols-3">
        {stats.map((s) => (
          <li key={s.label}>
            <Link href={s.href} className={`block border bg-white p-5 hover:border-navy-900 ${s.highlight ? "border-volt-500" : "border-steel-200"}`}>
              <p className="text-sm text-steel-500">{s.label}</p>
              <p className="mt-2 text-3xl font-semibold text-navy-900">{s.value}</p>
            </Link>
          </li>
        ))}
      </ul>
      <Panel title="Son qiymət sorğuları" className="mt-8" actions={<Link href="/admin/quotes" className="text-sm text-volt-600">Hamısı →</Link>}>
        {latest.length ? (
          <ul className="divide-y divide-steel-100">
            {latest.map((q) => (
              <li key={q.id}>
                <Link href={`/admin/quotes/${q.id}`} className="flex flex-wrap items-center justify-between gap-3 py-3 hover:text-volt-600">
                  <span>
                    <span className="font-mono text-xs text-steel-400">#{q.id}</span>{" "}
                    <span className="font-medium">{q.fullName}</span>
                    {q.company && <span className="text-steel-500"> · {q.company}</span>}
                    <span className="block text-sm text-steel-500">{q.productName} × {q.quantity}</span>
                  </span>
                  <span className="flex items-center gap-3 text-sm text-steel-500">
                    {formatDate(q.createdAt)}
                    <Badge tone={QUOTE_STATUS_LABELS[q.status].tone}>{QUOTE_STATUS_LABELS[q.status].label}</Badge>
                  </span>
                </Link>
              </li>
            ))}
          </ul>
        ) : (
          <p className="text-sm text-steel-500">Hələ sorğu daxil olmayıb.</p>
        )}
      </Panel>
    </>
  );
}
