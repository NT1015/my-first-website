import { desc, eq } from "drizzle-orm";
import { getDb, schema } from "@/db";
import type { QuoteStatus } from "@/db/schema";
import { getCurrentAdmin } from "@/lib/auth/session";
import { can } from "@/lib/auth/permissions";

const STATUSES = ["new", "in_progress", "quoted", "won", "closed"];

function cell(v: unknown): string {
  let s = v instanceof Date ? v.toISOString() : String(v ?? "");
  // Neutralise spreadsheet formula injection.
  if (/^[=+\-@\t\r]/.test(s)) s = `'${s}`;
  return `"${s.replace(/"/g, '""')}"`;
}

export async function GET(req: Request) {
  const admin = await getCurrentAdmin();
  if (!admin) return new Response("Unauthorized", { status: 401 });
  if (!can(admin.role, "quotes")) return new Response("Forbidden", { status: 403 });
  const status = new URL(req.url).searchParams.get("status");
  const db = await getDb();
  const t = schema.quoteRequests;
  const rows = await db
    .select()
    .from(t)
    .where(status && STATUSES.includes(status) ? eq(t.status, status as QuoteStatus) : undefined)
    .orderBy(desc(t.createdAt));
  const head = ["id", "created_at", "status", "full_name", "company", "email", "phone", "product", "quantity", "note", "admin_note", "locale"];
  const lines = rows.map((r) =>
    [r.id, r.createdAt, r.status, r.fullName, r.company, r.email, r.phone, r.productName, r.quantity, r.note, r.adminNote, r.locale].map(cell).join(","),
  );
  const csv = "﻿" + [head.join(","), ...lines].join("\r\n");
  return new Response(csv, {
    headers: {
      "Content-Type": "text/csv; charset=utf-8",
      "Content-Disposition": `attachment; filename="quote-requests-${new Date().toISOString().slice(0, 10)}.csv"`,
      "Cache-Control": "no-store",
    },
  });
}
