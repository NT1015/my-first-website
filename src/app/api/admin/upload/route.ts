import { NextResponse } from "next/server";
import { getCurrentAdmin } from "@/lib/auth/session";
import { canUpload } from "@/lib/auth/permissions";
import { saveUpload, sniffMime, uploadLimits } from "@/lib/storage";

export async function POST(req: Request) {
  const admin = await getCurrentAdmin();
  if (!admin) return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  if (!canUpload(admin.role)) return NextResponse.json({ error: "İcazəniz yoxdur." }, { status: 403 });

  // Same-origin check against CSRF (cookies are SameSite=Lax, this adds a second layer).
  const origin = req.headers.get("origin");
  const host = req.headers.get("x-forwarded-host") ?? req.headers.get("host");
  if (origin && host && new URL(origin).host !== host) {
    return NextResponse.json({ error: "Forbidden" }, { status: 403 });
  }

  const form = await req.formData().catch(() => null);
  const file = form?.get("file");
  if (!(file instanceof File)) return NextResponse.json({ error: "Fayl seçilməyib." }, { status: 400 });
  if (file.size > 20 * 1024 * 1024) return NextResponse.json({ error: "Fayl çox böyükdür (maks. 20 MB)." }, { status: 413 });

  const data = new Uint8Array(await file.arrayBuffer());
  const mime = sniffMime(data);
  const expect = form?.get("kind") === "document" ? "document" : "image";
  if (!mime || (expect === "document") !== (mime === "application/pdf")) {
    return NextResponse.json(
      { error: expect === "document" ? "Yalnız PDF faylı yükləyin." : "Yalnız JPG, PNG, WebP və ya AVIF şəkil yükləyin." },
      { status: 415 },
    );
  }
  if (data.byteLength > uploadLimits(mime).max) {
    return NextResponse.json({ error: "Fayl həcmi limiti aşır." }, { status: 413 });
  }
  try {
    const url = await saveUpload(data, mime, mime === "application/pdf" ? "documents" : "images");
    return NextResponse.json({ url });
  } catch (err) {
    console.error("[upload]", err);
    return NextResponse.json({ error: "Yükləmə alınmadı." }, { status: 500 });
  }
}
