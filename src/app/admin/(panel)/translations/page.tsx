import type { Metadata } from "next";
import Link from "next/link";
import { getDb, schema } from "@/db";
import { AdminForm } from "@/components/admin/admin-form";
import { ConfirmSubmit } from "@/components/admin/confirm-submit";
import { AdminHeader, Notice, adminBtn } from "@/components/admin/ui";
import { baseDictionaries } from "@/i18n/dictionaries";
import { flattenDictionary } from "@/i18n/flatten";
import { resetTranslationsAction, saveTranslationsAction } from "@/lib/actions/admin";
import { requireAccess } from "@/lib/auth/session";

export const metadata: Metadata = { title: "İnterfeys tərcümələri" };

const SECTION_LABELS: Record<string, string> = {
  meta: "SEO başlıq və təsvirləri",
  nav: "Menyu",
  common: "Ümumi",
  demoNotice: "Demo bildirişi",
  home: "Ana səhifə",
  services: "Xidmətlər",
  about: "Haqqımızda",
  projects: "Layihələr",
  contact: "Əlaqə",
  catalog: "Kataloq",
  product: "Məhsul səhifəsi",
  quote: "Qiymət sorğusu formu",
  validation: "Form xəta mesajları",
  footer: "Footer",
  notFound: "404 səhifəsi",
};

export default async function TranslationsPage({ searchParams }: { searchParams: Promise<Record<string, string | string[] | undefined>> }) {
  await requireAccess("translations");
  const sp = await searchParams;
  const sections = Object.keys(baseDictionaries.az);
  const section = typeof sp.section === "string" && sections.includes(sp.section) ? sp.section : "home";
  const flat = {
    az: flattenDictionary(baseDictionaries.az),
    ru: flattenDictionary(baseDictionaries.ru),
    en: flattenDictionary(baseDictionaries.en),
  };
  const keys = Object.keys(flat.az).filter((k) => k.split(".")[0] === section);
  const db = await getDb();
  const overrides = new Map((await db.select().from(schema.translations)).map((r) => [r.key, r]));
  const overriddenSections = new Set([...overrides.keys()].map((k) => k.split(".")[0]));

  return (
    <>
      <AdminHeader
        title="İnterfeys tərcümələri"
        description="Menyu, düymə, form və bölmə mətnlərini üç dildə dəyişin. Boş sahə standart mətni saxlayır. Məhsul, kateqoriya və layihə mətnləri öz formalarında tərcümə olunur."
      />
      {sp.reset && <Notice>Bölmə standart mətnlərə qaytarıldı.</Notice>}
      <div className="grid gap-6 lg:grid-cols-[220px_1fr]">
        <nav aria-label="Bölmələr">
          <ul className="space-y-0.5 border border-steel-200 bg-white p-2 text-sm">
            {sections.map((s) => (
              <li key={s}>
                <Link
                  href={`/admin/translations?section=${s}`}
                  aria-current={s === section ? "page" : undefined}
                  className={`flex items-center justify-between px-3 py-2 ${s === section ? "bg-navy-900 text-white" : "text-steel-700 hover:bg-steel-100"}`}
                >
                  {SECTION_LABELS[s] ?? s}
                  {overriddenSections.has(s) && <span className="size-1.5 bg-volt-400" title="Dəyişdirilmiş mətnlər var" />}
                </Link>
              </li>
            ))}
          </ul>
        </nav>
        <div>
          <AdminForm
            action={saveTranslationsAction}
            successMessage="Tərcümələr yadda saxlanıldı."
            footerExtra={<span className="text-xs text-steel-500">{keys.length} mətn · {"{count}"}, {"{id}"} kimi yer tutucuları saxlayın.</span>}
          >
            <input type="hidden" name="section" value={section} />
            <div className="divide-y divide-steel-200 border border-steel-200 bg-white">
              {keys.map((key) => {
                const o = overrides.get(key);
                const long = flat.az[key].length > 90;
                return (
                  <div key={key} className="p-4">
                    <p className="mb-2 font-mono text-[0.72rem] text-steel-500">{key.split(".").slice(1).join(" › ")}</p>
                    <div className="grid gap-2 xl:grid-cols-3">
                      {(["az", "ru", "en"] as const).map((l) => {
                        const value = o?.[l] ?? flat[l][key];
                        const changed = !!o?.[l];
                        const props = {
                          name: `${key}::${l}`,
                          defaultValue: value,
                          lang: l,
                          "aria-label": `${key} (${l.toUpperCase()})`,
                          className: `field-input text-sm ${changed ? "border-volt-400 bg-volt-50/40" : ""}`,
                        };
                        return (
                          <label key={l} className="block">
                            <span className="mb-1 block font-mono text-[0.65rem] text-steel-400">{l.toUpperCase()}{changed && " · dəyişdirilib"}</span>
                            {long ? <textarea rows={3} {...props} /> : <input {...props} />}
                          </label>
                        );
                      })}
                    </div>
                  </div>
                );
              })}
            </div>
          </AdminForm>
          {overriddenSections.has(section) && (
            <form action={resetTranslationsAction} className="mt-4">
              <input type="hidden" name="section" value={section} />
              <ConfirmSubmit message="Bu bölmədəki bütün dəyişikliklər silinsin?" className={adminBtn.secondary}>Bölməni standart mətnlərə qaytar</ConfirmSubmit>
            </form>
          )}
        </div>
      </div>
    </>
  );
}
