"use client";

import { SlidersHorizontal } from "lucide-react";
import { useState, type ReactNode } from "react";

/** Sidebar on desktop; collapsible panel on mobile. Fields are rendered once so the GET form submits each value once. */
export function FiltersPanel({ title, showLabel, hideLabel, children }: { title: string; showLabel: string; hideLabel: string; children: ReactNode }) {
  const [open, setOpen] = useState(false);
  return (
    <div className="border border-steel-200 lg:border-0">
      <button
        type="button"
        onClick={() => setOpen((v) => !v)}
        aria-expanded={open}
        aria-controls="catalog-filters"
        className="flex w-full items-center justify-between px-4 py-3 font-medium text-navy-900 lg:hidden"
      >
        <span className="flex items-center gap-2"><SlidersHorizontal className="size-4" strokeWidth={1.75} aria-hidden /> {title}</span>
        <span className="text-sm text-volt-600">{open ? hideLabel : showLabel}</span>
      </button>
      <h2 className="hidden items-center gap-2 text-sm font-semibold text-navy-900 lg:flex">
        <SlidersHorizontal className="size-4" strokeWidth={1.75} aria-hidden />
        {title}
      </h2>
      <div id="catalog-filters" className={`${open ? "block" : "hidden"} space-y-6 border-t border-steel-200 p-4 lg:mt-7 lg:block lg:space-y-7 lg:border-0 lg:p-0`}>
        {children}
      </div>
    </div>
  );
}
