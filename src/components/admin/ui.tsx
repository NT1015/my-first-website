import Link from "next/link";
import type { ReactNode } from "react";
import { CheckCircle2, AlertTriangle } from "lucide-react";

export function AdminHeader({ title, description, actions, back }: { title: string; description?: string; actions?: ReactNode; back?: { href: string; label: string } }) {
  return (
    <div className="mb-8 flex flex-col gap-4 border-b border-steel-200 pb-6 sm:flex-row sm:items-end sm:justify-between">
      <div>
        {back && (
          <Link href={back.href} className="mb-2 inline-block text-sm text-steel-500 hover:text-navy-900">
            ← {back.label}
          </Link>
        )}
        <h1 className="text-2xl font-semibold">{title}</h1>
        {description && <p className="mt-1 text-sm text-steel-500">{description}</p>}
      </div>
      {actions && <div className="flex flex-wrap gap-2">{actions}</div>}
    </div>
  );
}

export function Panel({ title, children, className = "", actions }: { title?: string; children: ReactNode; className?: string; actions?: ReactNode }) {
  return (
    <section className={`border border-steel-200 bg-white ${className}`}>
      {title && (
        <div className="flex items-center justify-between border-b border-steel-200 px-5 py-3.5">
          <h2 className="text-[0.95rem] font-semibold">{title}</h2>
          {actions}
        </div>
      )}
      <div className="p-5">{children}</div>
    </section>
  );
}

export function Notice({ tone = "success", children }: { tone?: "success" | "error"; children: ReactNode }) {
  const cls = tone === "success" ? "border-emerald-200 bg-emerald-50 text-emerald-900" : "border-red-200 bg-red-50 text-red-800";
  const Icon = tone === "success" ? CheckCircle2 : AlertTriangle;
  return (
    <div className={`mb-6 flex items-center gap-3 border px-4 py-3 text-sm ${cls}`} role={tone === "error" ? "alert" : "status"}>
      <Icon className="size-4 shrink-0" strokeWidth={1.75} aria-hidden />
      {children}
    </div>
  );
}

/** Standard notices driven by ?saved=1, ?deleted=1, ?error=... */
export function ResultNotice({ sp, errors = {} }: { sp: Record<string, string | string[] | undefined>; errors?: Record<string, string> }) {
  if (sp.saved) return <Notice>Dəyişikliklər yadda saxlanıldı.</Notice>;
  if (sp.deleted) return <Notice>Qeyd silindi.</Notice>;
  if (typeof sp.error === "string") return <Notice tone="error">{errors[sp.error] ?? "Əməliyyat alınmadı."}</Notice>;
  return null;
}

export function Badge({ children, tone = "gray" }: { children: ReactNode; tone?: "gray" | "blue" | "green" | "amber" | "red" | "navy" }) {
  const tones = {
    gray: "bg-steel-100 text-steel-700",
    blue: "bg-volt-50 text-volt-700",
    green: "bg-emerald-50 text-emerald-800",
    amber: "bg-amber-50 text-amber-800",
    red: "bg-red-50 text-red-700",
    navy: "bg-navy-900 text-white",
  };
  return <span className={`inline-flex items-center px-2 py-0.5 text-xs font-medium ${tones[tone]}`}>{children}</span>;
}

export const QUOTE_STATUS_LABELS = {
  new: { label: "Yeni", tone: "blue" },
  in_progress: { label: "İcrada", tone: "amber" },
  quoted: { label: "Təklif göndərilib", tone: "navy" },
  won: { label: "Sifarişə çevrildi", tone: "green" },
  closed: { label: "Bağlanıb", tone: "gray" },
} as const;

export const MESSAGE_STATUS_LABELS = {
  new: { label: "Yeni", tone: "blue" },
  read: { label: "Oxunub", tone: "gray" },
  archived: { label: "Arxiv", tone: "gray" },
} as const;

export function Table({ head, children, empty }: { head: ReactNode[]; children: ReactNode; empty?: boolean }) {
  return (
    <div className="overflow-x-auto border border-steel-200 bg-white">
      <table className="w-full min-w-[720px] text-left text-sm">
        <thead className="border-b border-steel-200 bg-steel-50 text-[0.78rem] tracking-wide text-steel-500 uppercase">
          <tr>
            {head.map((h, i) => (
              <th key={i} scope="col" className="px-4 py-3 font-medium">
                {h}
              </th>
            ))}
          </tr>
        </thead>
        <tbody className="divide-y divide-steel-100">{children}</tbody>
      </table>
      {empty && <p className="px-4 py-10 text-center text-sm text-steel-500">Heç bir qeyd yoxdur.</p>}
    </div>
  );
}

export const adminBtn = {
  primary: "inline-flex h-10 items-center gap-2 bg-volt-500 px-4 text-sm font-medium text-white hover:bg-volt-600 disabled:opacity-60",
  secondary: "inline-flex h-10 items-center gap-2 border border-steel-300 bg-white px-4 text-sm font-medium text-steel-800 hover:border-navy-900",
  danger: "inline-flex h-10 items-center gap-2 border border-red-200 bg-white px-4 text-sm font-medium text-red-700 hover:bg-red-50",
  small: "inline-flex h-8 items-center gap-1.5 border border-steel-300 bg-white px-3 text-xs font-medium text-steel-700 hover:border-navy-900",
};

export function formatDate(d: Date | string) {
  const date = typeof d === "string" ? new Date(d) : d;
  return new Intl.DateTimeFormat("az-Latn-AZ", { dateStyle: "medium", timeStyle: "short", timeZone: "Asia/Baku" }).format(date);
}
