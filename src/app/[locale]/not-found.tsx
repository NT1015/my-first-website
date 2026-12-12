import Link from "next/link";
import { headers } from "next/headers";
import { defaultLocale, isLocale } from "@/i18n/config";
import { baseDictionaries } from "@/i18n/dictionaries";

export default async function NotFound() {
  const h = await headers();
  const seg = (h.get("x-locale") ?? "").trim();
  const locale = isLocale(seg) ? seg : defaultLocale;
  const dict = baseDictionaries[locale].notFound;
  return (
    <section className="container-site flex min-h-[60vh] flex-col items-start justify-center py-24">
      <p className="font-mono text-sm text-volt-600">404</p>
      <h1 className="mt-4 text-4xl font-semibold">{dict.title}</h1>
      <p className="mt-4 max-w-lg text-lg text-steel-600">{dict.text}</p>
      <Link href={`/${locale}`} className="mt-8 inline-flex h-12 items-center bg-volt-500 px-6 font-medium text-white hover:bg-volt-600">
        {dict.back}
      </Link>
    </section>
  );
}
