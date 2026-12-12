import { NextResponse } from "next/server";
import { isLocale } from "@/i18n/config";
import { getDictionary } from "@/i18n/get-dictionary";
import { generateDatasheet } from "@/lib/datasheet";
import { getProductBySlug, getSiteSettings } from "@/lib/queries";
import { absoluteUrl } from "@/lib/seo";

export async function GET(_req: Request, { params }: { params: Promise<{ locale: string; slug: string }> }) {
  const { locale, slug } = await params;
  if (!isLocale(locale)) return new NextResponse("Not found", { status: 404 });
  const row = await getProductBySlug(slug);
  if (!row) return new NextResponse("Not found", { status: 404 });

  // An uploaded PDF always wins over the generated sheet.
  if (row.product.datasheetUrl) {
    return NextResponse.redirect(new URL(row.product.datasheetUrl, absoluteUrl("/")), 302);
  }

  const [dict, settings] = await Promise.all([getDictionary(locale), getSiteSettings()]);
  const pdf = await generateDatasheet({
    ...row,
    locale,
    dict,
    settings,
    url: absoluteUrl(`/${locale}/products/${slug}`),
  });
  const filename = `${row.product.model.replace(/[^\w.-]+/g, "_")}_${locale}.pdf`;
  return new NextResponse(Buffer.from(pdf), {
    headers: {
      "Content-Type": "application/pdf",
      "Content-Disposition": `inline; filename="${filename}"`,
      "Cache-Control": "public, max-age=300",
    },
  });
}
