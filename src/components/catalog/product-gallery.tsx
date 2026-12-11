"use client";

import { useState } from "react";
import { SmartImage } from "@/components/ui/smart-image";

export function ProductGallery({ images, alt, demoLabel }: { images: string[]; alt: string; demoLabel?: string }) {
  const [active, setActive] = useState(0);
  const list = images.length ? images : [""];
  return (
    <div>
      <div className="relative aspect-[4/3] overflow-hidden border border-steel-200 bg-steel-100">
        <SmartImage key={list[active]} src={list[active]} alt={alt} fill priority sizes="(min-width: 1024px) 55vw, 100vw" className="object-cover" />
        {demoLabel && (
          <span className="absolute top-4 left-4 bg-white/95 px-2.5 py-1 font-mono text-[0.68rem] font-medium tracking-[0.14em] text-amber-800 uppercase">{demoLabel}</span>
        )}
      </div>
      {list.length > 1 && (
        <ul className="mt-3 grid grid-cols-5 gap-3">
          {list.map((src, i) => (
            <li key={src + i}>
              <button
                type="button"
                onClick={() => setActive(i)}
                aria-label={`${alt} — ${i + 1}`}
                aria-pressed={i === active}
                className={`relative block aspect-square w-full overflow-hidden border ${i === active ? "border-volt-500 ring-1 ring-volt-500" : "border-steel-200 hover:border-steel-400"}`}
              >
                <SmartImage src={src} alt="" fill sizes="120px" className="object-cover" />
              </button>
            </li>
          ))}
        </ul>
      )}
    </div>
  );
}
