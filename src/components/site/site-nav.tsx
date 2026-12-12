"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { ChevronDown, Menu, Phone, X } from "lucide-react";
import { Suspense, useEffect, useRef, useState } from "react";
import type { Locale } from "@/i18n/config";
import { LanguageSwitcher } from "./language-switcher";

type NavItem = { href: string; label: string };
type CategoryLink = { href: string; label: string };

export function SiteNav({
  locale,
  items,
  productsItem,
  categories,
  allCategoriesLabel,
  quote,
  labels,
  phone,
}: {
  locale: Locale;
  items: NavItem[];
  productsItem: NavItem;
  categories: CategoryLink[];
  allCategoriesLabel: string;
  quote: NavItem;
  labels: { menu: string; close: string; language: string };
  phone: string;
}) {
  const pathname = usePathname();
  const [open, setOpen] = useState(false);
  const [dropdown, setDropdown] = useState(false);
  const [menuTop, setMenuTop] = useState(72);
  const dropdownRef = useRef<HTMLLIElement>(null);

  // Close menus after navigation (state adjusted during render, see react.dev "you might not need an effect").
  const [lastPath, setLastPath] = useState(pathname);
  if (pathname !== lastPath) {
    setLastPath(pathname);
    setOpen(false);
    setDropdown(false);
  }

  useEffect(() => {
    document.body.style.overflow = open ? "hidden" : "";
    const onKey = (e: KeyboardEvent) => {
      if (e.key === "Escape") {
        setOpen(false);
        setDropdown(false);
      }
    };
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, [open]);

  useEffect(() => {
    if (!dropdown) return;
    const onClick = (e: MouseEvent) => {
      if (!dropdownRef.current?.contains(e.target as Node)) setDropdown(false);
    };
    document.addEventListener("mousedown", onClick);
    return () => document.removeEventListener("mousedown", onClick);
  }, [dropdown]);

  const isActive = (href: string) =>
    href === `/${locale}` ? pathname === href : pathname === href || pathname.startsWith(`${href}/`);

  const linkClass = (href: string) =>
    `relative flex h-full items-center text-[0.94rem] font-medium transition-colors ${
      isActive(href) ? "text-navy-900" : "text-steel-600 hover:text-navy-900"
    }`;

  const activeBar = (href: string) =>
    isActive(href) ? <span aria-hidden className="absolute inset-x-0 -bottom-px h-0.5 bg-volt-500" /> : null;

  const [first, ...rest] = items;

  return (
    <>
      <nav aria-label="Main" className="hidden h-full lg:block">
        <ul className="flex h-full items-center gap-8">
          <li className="h-full">
            <Link href={first.href} className={linkClass(first.href)} aria-current={isActive(first.href) ? "page" : undefined}>
              {first.label}
              {activeBar(first.href)}
            </Link>
          </li>
          <li
            ref={dropdownRef}
            className="relative h-full"
            onMouseEnter={() => setDropdown(true)}
            onMouseLeave={() => setDropdown(false)}
          >
            <div className="flex h-full items-center gap-1">
              <Link href={productsItem.href} className={linkClass(productsItem.href)} aria-current={isActive(productsItem.href) ? "page" : undefined}>
                {productsItem.label}
                {activeBar(productsItem.href)}
              </Link>
              <button
                type="button"
                aria-expanded={dropdown}
                aria-controls="products-menu"
                aria-label={productsItem.label}
                onClick={() => setDropdown((v) => !v)}
                className="p-1 text-steel-500 hover:text-navy-900"
              >
                <ChevronDown className={`size-4 transition-transform ${dropdown ? "rotate-180" : ""}`} strokeWidth={1.75} />
              </button>
            </div>
            <div
              id="products-menu"
              hidden={!dropdown}
              className="absolute top-full left-1/2 z-50 w-[560px] -translate-x-1/2 border border-steel-200 bg-white shadow-[0_24px_48px_-24px_rgba(6,16,29,0.35)]"
            >
              <ul className="grid grid-cols-2 gap-px bg-steel-100 p-px">
                {categories.map((c) => (
                  <li key={c.href} className="bg-white">
                    <Link href={c.href} className="block px-5 py-3.5 text-sm text-steel-700 transition-colors hover:bg-steel-50 hover:text-navy-900">
                      {c.label}
                    </Link>
                  </li>
                ))}
              </ul>
              <Link href={productsItem.href} className="flex items-center justify-between border-t border-steel-200 bg-steel-50 px-5 py-3 text-sm font-medium text-volt-600 hover:text-volt-700">
                {allCategoriesLabel} <span aria-hidden>→</span>
              </Link>
            </div>
          </li>
          {rest.map((item) => (
            <li key={item.href} className="h-full">
              <Link href={item.href} className={linkClass(item.href)} aria-current={isActive(item.href) ? "page" : undefined}>
                {item.label}
                {activeBar(item.href)}
              </Link>
            </li>
          ))}
        </ul>
      </nav>

      <div className="flex items-center gap-3">
        <div className="md:hidden">
          <Suspense>
            <LanguageSwitcher current={locale} label={labels.language} tone="dark" />
          </Suspense>
        </div>
        <Link href={quote.href} className="hidden h-11 items-center bg-volt-500 px-5 text-sm font-medium text-white transition-colors hover:bg-volt-600 md:inline-flex">
          {quote.label}
        </Link>
        <button
          type="button"
          className="inline-flex size-11 items-center justify-center border border-steel-200 text-navy-900 lg:hidden"
          aria-expanded={open}
          aria-controls="mobile-menu"
          aria-label={open ? labels.close : labels.menu}
          onClick={(e) => {
            const header = e.currentTarget.closest("header");
            if (header) setMenuTop(Math.max(0, header.getBoundingClientRect().bottom));
            setOpen((v) => !v);
          }}
        >
          {open ? <X className="size-5" strokeWidth={1.75} /> : <Menu className="size-5" strokeWidth={1.75} />}
        </button>
      </div>

      <div
        id="mobile-menu"
        hidden={!open}
        style={{ top: menuTop }}
        className="fixed inset-x-0 bottom-0 z-40 overflow-y-auto border-t border-steel-200 bg-white lg:hidden"
      >
        <div className="container-site py-6">
          <ul className="divide-y divide-steel-200 border-y border-steel-200">
            {[first, productsItem, ...rest].map((item) => (
              <li key={item.href}>
                <Link
                  href={item.href}
                  className={`flex items-center justify-between py-4 text-lg font-medium ${isActive(item.href) ? "text-volt-600" : "text-navy-900"}`}
                >
                  {item.label}
                  <span aria-hidden className="text-steel-400">→</span>
                </Link>
                {item.href === productsItem.href && (
                  <ul className="mb-4 grid gap-1 pl-3">
                    {categories.map((c) => (
                      <li key={c.href}>
                        <Link href={c.href} className="block py-1.5 text-[0.95rem] text-steel-600">
                          {c.label}
                        </Link>
                      </li>
                    ))}
                  </ul>
                )}
              </li>
            ))}
          </ul>
          <Link href={quote.href} className="mt-6 flex h-12 items-center justify-center bg-volt-500 font-medium text-white">
            {quote.label}
          </Link>
          <div className="mt-6 flex items-center justify-between">
            <a href={`tel:${phone.replace(/[^+\d]/g, "")}`} className="flex items-center gap-2 text-steel-700">
              <Phone className="size-4" strokeWidth={1.75} /> {phone}
            </a>
            <Suspense>
              <LanguageSwitcher current={locale} label={labels.language} tone="dark" />
            </Suspense>
          </div>
        </div>
      </div>
    </>
  );
}
