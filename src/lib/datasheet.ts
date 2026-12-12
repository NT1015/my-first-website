import "server-only";
import fs from "node:fs/promises";
import path from "node:path";
import fontkit from "@pdf-lib/fontkit";
import { PDFDocument, rgb, type PDFFont, type PDFPage } from "pdf-lib";
import type { Brand, Category, Product } from "@/db/schema";
import type { Locale } from "@/i18n/config";
import type { Dictionary } from "@/i18n/dictionaries";
import { loc } from "./i18n-utils";
import type { SiteSettings } from "./site-settings";

const NAVY = rgb(10 / 255, 26 / 255, 48 / 255);
const BLUE = rgb(31 / 255, 102 / 255, 255 / 255);
const GRAY = rgb(106 / 255, 117 / 255, 132 / 255);
const TEXT = rgb(35 / 255, 42 / 255, 51 / 255);
const LIGHT = rgb(245 / 255, 247 / 255, 250 / 255);
const LINE = rgb(220 / 255, 225 / 255, 232 / 255);

const A4 = { w: 595.28, h: 841.89 };
const M = 48;

let fontCache: Promise<[Uint8Array, Uint8Array]> | null = null;
function loadFonts() {
  fontCache ??= Promise.all([
    fs.readFile(path.join(process.cwd(), "assets/fonts/IBMPlexSans_400Regular.ttf")),
    fs.readFile(path.join(process.cwd(), "assets/fonts/IBMPlexSans_600SemiBold.ttf")),
  ]).then(([a, b]) => [new Uint8Array(a), new Uint8Array(b)] as [Uint8Array, Uint8Array]);
  return fontCache;
}

function wrap(text: string, font: PDFFont, size: number, maxWidth: number): string[] {
  const lines: string[] = [];
  for (const paragraph of text.split(/\n/)) {
    let line = "";
    for (const word of paragraph.split(/\s+/).filter(Boolean)) {
      const candidate = line ? `${line} ${word}` : word;
      if (font.widthOfTextAtSize(candidate, size) <= maxWidth) line = candidate;
      else {
        if (line) lines.push(line);
        line = word;
      }
    }
    lines.push(line);
  }
  return lines;
}

/** Generates a one- or multi-page PDF datasheet from catalog data (used when no PDF was uploaded). */
export async function generateDatasheet({
  product,
  category,
  brand,
  locale,
  dict,
  settings,
  url,
}: {
  product: Product;
  category: Category;
  brand: Brand | null;
  locale: Locale;
  dict: Dictionary;
  settings: SiteSettings;
  url: string;
}): Promise<Uint8Array> {
  const doc = await PDFDocument.create();
  doc.registerFontkit(fontkit);
  const [regBytes, boldBytes] = await loadFonts();
  const regular = await doc.embedFont(regBytes, { subset: true });
  const bold = await doc.embedFont(boldBytes, { subset: true });

  const name = loc(product.name, locale);
  const company = loc(settings.companyName, locale);
  doc.setTitle(`${product.model} — ${dict.product.datasheet}`);
  doc.setAuthor(company);
  doc.setSubject(name);
  doc.setLanguage(locale);

  let page: PDFPage = doc.addPage([A4.w, A4.h]);
  let y = 0;
  const contentWidth = A4.w - M * 2;

  const drawFooter = (pg: PDFPage) => {
    pg.drawLine({ start: { x: M, y: 52 }, end: { x: A4.w - M, y: 52 }, thickness: 0.5, color: LINE });
    const footer = `${company} · ${settings.phone} · ${settings.email}`;
    pg.drawText(footer, { x: M, y: 38, size: 8, font: regular, color: GRAY });
    pg.drawText(url, { x: M, y: 26, size: 7, font: regular, color: GRAY });
    const date = new Date().toISOString().slice(0, 10);
    pg.drawText(date, { x: A4.w - M - regular.widthOfTextAtSize(date, 8), y: 38, size: 8, font: regular, color: GRAY });
  };

  const newPage = () => {
    drawFooter(page);
    page = doc.addPage([A4.w, A4.h]);
    y = A4.h - M;
  };
  const ensure = (needed: number) => {
    if (y - needed < 72) newPage();
  };

  // Header band
  page.drawRectangle({ x: 0, y: A4.h - 92, width: A4.w, height: 92, color: NAVY });
  page.drawCircle({ x: M + 9, y: A4.h - 46, size: 9, borderColor: rgb(1, 1, 1), borderWidth: 1.6 });
  page.drawCircle({ x: M + 19, y: A4.h - 46, size: 9, borderColor: BLUE, borderWidth: 1.6 });
  page.drawText(settings.brandMark, { x: M + 38, y: A4.h - 50, size: 12, font: bold, color: rgb(1, 1, 1) });
  const label = dict.product.datasheet.toUpperCase();
  page.drawText(label, { x: A4.w - M - regular.widthOfTextAtSize(label, 8.5), y: A4.h - 49, size: 8.5, font: regular, color: rgb(0.75, 0.8, 0.88) });
  y = A4.h - 130;

  // Title block
  page.drawText(loc(category.name, locale).toUpperCase(), { x: M, y, size: 8.5, font: regular, color: BLUE });
  y -= 22;
  for (const line of wrap(name, bold, 18, contentWidth)) {
    page.drawText(line, { x: M, y, size: 18, font: bold, color: NAVY });
    y -= 23;
  }
  const meta = [`${dict.product.model}: ${product.model}`, brand ? `${dict.product.brand}: ${brand.name}` : "", product.sku ? `${dict.product.sku}: ${product.sku}` : ""]
    .filter(Boolean)
    .join("    ");
  page.drawText(meta, { x: M, y: y + 2, size: 9.5, font: regular, color: GRAY });
  y -= 22;

  if (product.isDemo) {
    page.drawRectangle({ x: M, y: y - 6, width: contentWidth, height: 20, color: rgb(1, 0.97, 0.88) });
    page.drawText(dict.product.demoNote, { x: M + 8, y: y, size: 8.5, font: regular, color: rgb(0.55, 0.35, 0.05) });
    y -= 28;
  }

  const paragraph = (text: string, size = 10, color = TEXT) => {
    for (const line of wrap(text, regular, size, contentWidth)) {
      ensure(size + 6);
      page.drawText(line, { x: M, y, size, font: regular, color });
      y -= size + 5;
    }
  };
  const heading = (text: string) => {
    ensure(40);
    y -= 10;
    page.drawText(text, { x: M, y, size: 11.5, font: bold, color: NAVY });
    y -= 8;
    page.drawLine({ start: { x: M, y }, end: { x: A4.w - M, y }, thickness: 1, color: NAVY });
    y -= 16;
  };

  paragraph(loc(product.summary, locale), 10.5);
  y -= 4;

  // Specifications table
  if (product.specs.length) {
    heading(dict.product.specs);
    const col = contentWidth * 0.48;
    product.specs.forEach((row, i) => {
      const labelLines = wrap(loc(row.label, locale), regular, 9.5, col - 12);
      const valueLines = wrap(row.value, bold, 9.5, contentWidth - col - 12);
      const h = Math.max(labelLines.length, valueLines.length) * 13 + 8;
      ensure(h);
      if (i % 2 === 0) page.drawRectangle({ x: M, y: y - h + 12, width: contentWidth, height: h, color: LIGHT });
      labelLines.forEach((l, j) => page.drawText(l, { x: M + 8, y: y - j * 13, size: 9.5, font: regular, color: GRAY }));
      valueLines.forEach((l, j) => page.drawText(l, { x: M + col, y: y - j * 13, size: 9.5, font: bold, color: TEXT }));
      y -= h;
    });
    y -= 6;
  }

  if (product.keyFeatures.length) {
    heading(dict.product.keyFeatures);
    for (const f of product.keyFeatures) {
      const lines = wrap(loc(f, locale), regular, 10, contentWidth - 14);
      ensure(lines.length * 15);
      page.drawRectangle({ x: M, y: y + 2.5, width: 4, height: 4, color: BLUE });
      lines.forEach((l, j) => page.drawText(l, { x: M + 14, y: y - j * 15, size: 10, font: regular, color: TEXT }));
      y -= lines.length * 15 + 2;
    }
  }

  const description = loc(product.description, locale);
  if (description) {
    heading(dict.product.description);
    paragraph(description);
  }
  const applications = loc(product.applications, locale);
  if (applications) {
    heading(dict.product.applications);
    paragraph(applications);
  }

  drawFooter(page);
  return doc.save();
}
