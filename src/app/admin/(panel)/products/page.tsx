import type { Metadata } from "next";
import Link from "next/link";
import { asc, eq, ilike, or, and, type SQL } from "drizzle-orm";
import { Plus } from "lucide-react";
import { getDb, schema } from "@/db";
import { AdminHeader, Badge, ResultNotice, Table, adminBtn } from "@/components/admin/ui";
import { toggleProductAction } from "@/lib/actions/admin";
import { requireAccess } from "@/lib/auth/session";

export const metadata: Metadata = { title: "Məhsullar" };

export default async function ProductsAdmin({ searchParams }: { searchParams: Promise<Record<string, string | string[] | undefined>> }) {
  await requireAccess("products");
  const sp = await searchParams;
  const q = typeof sp.q === "string" ? sp.q.trim().slice(0, 100) : "";
  const cat = typeof sp.category === "string" ? Number(sp.category) : 0;
  const db = await getDb();
  const { products: p, categories: c, brands: b } = schema;
  const conds: SQL[] = [];
  if (q) {
    const pat = `%${q.replace(/[\\%_]/g, (m) => `\\${m}`)}%`;
    conds.push(or(ilike(p.model, pat), ilike(p.slug, pat), ilike(p.sku, pat))!);
  }
  if (cat) conds.push(eq(p.categoryId, cat));
  const [rows, categories] = await Promise.all([
    db
      .select({ id: p.id, slug: p.slug, model: p.model, name: p.name, images: p.images, active: p.active, featured: p.featured, isDemo: p.isDemo, category: c.name, brand: b.name, translations: p.name })
      .from(p)
      .innerJoin(c, eq(p.categoryId, c.id))
      .leftJoin(b, eq(p.brandId, b.id))
      .where(conds.length ? and(...conds) : undefined)
      .orderBy(asc(p.sortOrder), asc(p.id)),
    db.select().from(c).orderBy(asc(c.sortOrder)),
  ]);

  return (
    <>
      <AdminHeader title="Məhsullar" description={`${rows.length} məhsul`} actions={<Link href="/admin/products/new" className={adminBtn.primary}><Plus className="size-4" /> Yeni məhsul</Link>} />
      <ResultNotice sp={sp} />
      <form className="mb-5 flex flex-wrap gap-2" method="get">
        <input name="q" defaultValue={q} placeholder="Model, slug, SKU..." className="field-input h-10 max-w-xs py-0 text-sm" aria-label="Axtarış" />
        <select name="category" defaultValue={cat || ""} className="field-input h-10 w-auto py-0 text-sm" aria-label="Kateqoriya">
          <option value="">Bütün kateqoriyalar</option>
          {categories.map((x) => <option key={x.id} value={x.id}>{x.name.az}</option>)}
        </select>
        <button className={adminBtn.secondary}>Filtrlə</button>
      </form>
      <Table head={["", "Model / ad", "Kateqoriya", "Tərcümə", "Status", ""]} empty={!rows.length}>
        {rows.map((r) => (
          <tr key={r.id}>
            <td className="w-16 px-4 py-2">
              <div className="size-12 overflow-hidden bg-steel-100">
                {/* eslint-disable-next-line @next/next/no-img-element */}
                {r.images[0] && <img src={r.images[0].replace("w=2000", "w=200")} alt="" className="size-full object-cover" loading="lazy" />}
              </div>
            </td>
            <td className="px-4 py-2">
              <Link href={`/admin/products/${r.id}`} className="font-medium text-navy-900 hover:text-volt-600">{r.model}</Link>
              <p className="max-w-md truncate text-xs text-steel-500">{r.name.az}</p>
            </td>
            <td className="px-4 py-2 text-steel-600">{r.category.az}{r.brand && <span className="block text-xs text-steel-400">{r.brand}</span>}</td>
            <td className="px-4 py-2 font-mono text-xs">
              {(["az", "ru", "en"] as const).map((l) => (
                <span key={l} className={`mr-1 ${r.translations[l] ? "text-emerald-700" : "text-amber-600"}`} title={r.translations[l] ? "Var" : "Yoxdur"}>{l.toUpperCase()}</span>
              ))}
            </td>
            <td className="space-x-1 px-4 py-2">
              <form action={toggleProductAction} className="inline">
                <input type="hidden" name="id" value={r.id} />
                <input type="hidden" name="field" value="active" />
                <button title="Dəyiş">{r.active ? <Badge tone="green">Aktiv</Badge> : <Badge>Gizli</Badge>}</button>
              </form>
              <form action={toggleProductAction} className="inline">
                <input type="hidden" name="id" value={r.id} />
                <input type="hidden" name="field" value="featured" />
                <button title="Dəyiş">{r.featured ? <Badge tone="blue">Seçilmiş</Badge> : <Badge>Adi</Badge>}</button>
              </form>
              {r.isDemo && <Badge tone="amber">Demo</Badge>}
            </td>
            <td className="px-4 py-2 text-right whitespace-nowrap">
              <a href={`/az/products/${r.slug}`} target="_blank" rel="noopener" className={`${adminBtn.small} mr-1`}>Bax</a>
              <Link href={`/admin/products/${r.id}`} className={adminBtn.small}>Redaktə</Link>
            </td>
          </tr>
        ))}
      </Table>
    </>
  );
}
