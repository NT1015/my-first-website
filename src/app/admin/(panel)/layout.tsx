import type { ReactNode } from "react";
import { count, eq } from "drizzle-orm";
import { getDb, schema } from "@/db";
import { requireAdmin } from "@/lib/auth/session";
import { getSiteSettings } from "@/lib/queries";
import { AdminSidebar } from "./sidebar";

export default async function PanelLayout({ children }: { children: ReactNode }) {
  const admin = await requireAdmin();
  const db = await getDb();
  const [[q], [m], settings] = await Promise.all([
    db.select({ n: count() }).from(schema.quoteRequests).where(eq(schema.quoteRequests.status, "new")),
    db.select({ n: count() }).from(schema.contactMessages).where(eq(schema.contactMessages.status, "new")),
    getSiteSettings(),
  ]);
  return (
    <div className="lg:grid lg:min-h-dvh lg:grid-cols-[248px_1fr]">
      <AdminSidebar user={{ name: admin.name, email: admin.email, role: admin.role }} counts={{ quotes: q.n, messages: m.n }} brandMark={settings.brandMark} />
      <main className="min-w-0 px-5 py-8 sm:px-8 lg:px-10">
        {admin.role === "viewer" && (
          <p className="mb-6 border-l-2 border-amber-500 bg-amber-50 px-4 py-3 text-sm text-amber-900">Sizin yalnız baxış hüququnuz var: dəyişikliklər yadda saxlanılmayacaq.</p>
        )}
        {children}
      </main>
    </div>
  );
}
