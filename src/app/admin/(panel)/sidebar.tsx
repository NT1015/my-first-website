"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { useState } from "react";
import { Building2, Users, ExternalLink, FolderKanban, Gauge, Image as ImageIcon, Inbox, Languages, LogOut, Menu, Package, Shapes, Tags, UserRound, X, Mail } from "lucide-react";
import { logoutAction } from "@/lib/actions/admin";
import { can, ROLE_SHORT, type AdminRole, type AdminSection } from "@/lib/auth/permissions";

const NAV = [
  { href: "/admin", section: "dashboard", label: "İdarə paneli", icon: Gauge },
  { href: "/admin/quotes", section: "quotes", label: "Qiymət sorğuları", icon: Inbox, count: "quotes" },
  { href: "/admin/messages", section: "messages", label: "Mesajlar", icon: Mail, count: "messages" },
  { href: "/admin/products", section: "products", label: "Məhsullar", icon: Package },
  { href: "/admin/categories", section: "categories", label: "Kateqoriyalar", icon: Shapes },
  { href: "/admin/brands", section: "brands", label: "Brendlər", icon: Tags },
  { href: "/admin/projects", section: "projects", label: "Layihələr", icon: FolderKanban },
  { href: "/admin/banners", section: "banners", label: "Ana səhifə bannerləri", icon: ImageIcon },
  { href: "/admin/translations", section: "translations", label: "İnterfeys tərcümələri", icon: Languages },
  { href: "/admin/settings", section: "settings", label: "Şirkət və əlaqə", icon: Building2 },
  { href: "/admin/users", section: "users", label: "İstifadəçilər", icon: Users },
  { href: "/admin/account", label: "Hesab", icon: UserRound },
] as const satisfies readonly { href: string; label: string; section?: AdminSection; icon: unknown; count?: string }[];

export function AdminSidebar({ user, counts, brandMark }: { user: { name: string; email: string; role: AdminRole }; counts: { quotes: number; messages: number }; brandMark: string }) {
  const pathname = usePathname();
  const [open, setOpen] = useState(false);
  const active = (href: string) => (href === "/admin" ? pathname === href : pathname.startsWith(href));

  return (
    <aside className="bg-navy-950 text-white lg:sticky lg:top-0 lg:h-dvh">
      <div className="flex h-16 items-center justify-between px-5">
        <Link href="/admin" className="text-sm font-semibold tracking-[0.08em]">
          {brandMark} <span className="ml-1 font-mono text-[0.65rem] font-normal text-white/50">ADMIN</span>
        </Link>
        <button type="button" className="p-2 lg:hidden" aria-label={open ? "Bağla" : "Menyu"} aria-expanded={open} onClick={() => setOpen((v) => !v)}>
          {open ? <X className="size-5" /> : <Menu className="size-5" />}
        </button>
      </div>
      <div className={`${open ? "block" : "hidden"} lg:flex lg:h-[calc(100dvh-4rem)] lg:flex-col`}>
        <nav className="flex-1 overflow-y-auto px-3 py-2">
          <ul className="space-y-0.5">
            {NAV.filter((item) => !("section" in item) || can(user.role, item.section)).map((item) => {
              const Icon = item.icon;
              const n = "count" in item ? counts[item.count] : 0;
              return (
                <li key={item.href}>
                  <Link
                    href={item.href}
                    onClick={() => setOpen(false)}
                    aria-current={active(item.href) ? "page" : undefined}
                    className={`flex items-center gap-3 px-3 py-2 text-sm ${active(item.href) ? "bg-white/10 text-white" : "text-white/65 hover:bg-white/5 hover:text-white"}`}
                  >
                    <Icon className="size-4" strokeWidth={1.75} aria-hidden />
                    <span className="flex-1">{item.label}</span>
                    {n > 0 && <span className="bg-volt-500 px-1.5 text-[0.7rem] font-medium">{n}</span>}
                  </Link>
                </li>
              );
            })}
          </ul>
        </nav>
        <div className="border-t border-white/10 p-4 text-sm">
          <a href="/az" target="_blank" rel="noopener" className="mb-3 flex items-center gap-2 text-white/65 hover:text-white">
            <ExternalLink className="size-4" strokeWidth={1.75} /> Sayta bax
          </a>
          <p className="truncate font-medium">{user.name}</p>
          <p className="truncate text-xs text-white/50">{user.email}</p>
          <p className="mt-1 font-mono text-[0.65rem] uppercase tracking-wider text-white/40">{ROLE_SHORT[user.role]}</p>
          <form action={logoutAction} className="mt-3">
            <button type="submit" className="flex items-center gap-2 text-white/65 hover:text-white">
              <LogOut className="size-4" strokeWidth={1.75} /> Çıxış
            </button>
          </form>
        </div>
      </div>
    </aside>
  );
}
