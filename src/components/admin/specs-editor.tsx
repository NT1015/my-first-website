"use client";

import { useState } from "react";
import { ArrowDown, ArrowUp, Plus, Trash2 } from "lucide-react";
import type { SpecRow } from "@/db/schema";

const empty = (): SpecRow => ({ label: { az: "", ru: "", en: "" }, value: "" });

/** Editable technical specification table. Labels are translated; values are language-neutral (numbers, units, standards). */
export function SpecsEditor({ name, defaultValue }: { name: string; defaultValue: SpecRow[] }) {
  const [rows, setRows] = useState<SpecRow[]>(defaultValue.length ? defaultValue : [empty()]);
  const update = (i: number, patch: (r: SpecRow) => SpecRow) => setRows((prev) => prev.map((r, j) => (j === i ? patch(r) : r)));
  const move = (i: number, d: -1 | 1) =>
    setRows((prev) => {
      const j = i + d;
      if (j < 0 || j >= prev.length) return prev;
      const next = [...prev];
      [next[i], next[j]] = [next[j], next[i]];
      return next;
    });
  const cell = "w-full border-0 bg-transparent px-2 py-2 text-sm focus:bg-white focus:outline focus:outline-volt-500";

  return (
    <div>
      <input type="hidden" name={name} value={JSON.stringify(rows.filter((r) => r.value.trim() || r.label.az.trim()))} />
      <div className="overflow-x-auto border border-steel-200 bg-white">
        <table className="w-full min-w-[760px] text-left">
          <thead className="bg-steel-50 text-[0.72rem] tracking-wide text-steel-500 uppercase">
            <tr>
              <th className="px-2 py-2 font-medium">Parametr (AZ)</th>
              <th className="px-2 py-2 font-medium">Parametr (RU)</th>
              <th className="px-2 py-2 font-medium">Parametr (EN)</th>
              <th className="px-2 py-2 font-medium">Dəyər</th>
              <th className="w-24" />
            </tr>
          </thead>
          <tbody className="divide-y divide-steel-100">
            {rows.map((r, i) => (
              <tr key={i}>
                {(["az", "ru", "en"] as const).map((l) => (
                  <td key={l} className="border-r border-steel-100">
                    <input aria-label={`Parametr ${l.toUpperCase()} ${i + 1}`} lang={l} className={cell} value={r.label[l]} onChange={(e) => update(i, (x) => ({ ...x, label: { ...x.label, [l]: e.target.value } }))} />
                  </td>
                ))}
                <td className="border-r border-steel-100">
                  <input aria-label={`Dəyər ${i + 1}`} className={`${cell} font-mono`} value={r.value} placeholder="1000 kVA" onChange={(e) => update(i, (x) => ({ ...x, value: e.target.value }))} />
                </td>
                <td className="px-1 whitespace-nowrap">
                  <button type="button" onClick={() => move(i, -1)} aria-label="Yuxarı" className="p-1.5 text-steel-400 hover:text-navy-900"><ArrowUp className="size-3.5" /></button>
                  <button type="button" onClick={() => move(i, 1)} aria-label="Aşağı" className="p-1.5 text-steel-400 hover:text-navy-900"><ArrowDown className="size-3.5" /></button>
                  <button type="button" onClick={() => setRows((p) => p.filter((_, j) => j !== i))} aria-label="Sətri sil" className="p-1.5 text-red-500 hover:text-red-700"><Trash2 className="size-3.5" /></button>
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
      <button type="button" onClick={() => setRows((p) => [...p, empty()])} className="mt-2 inline-flex items-center gap-1.5 text-sm font-medium text-volt-600 hover:text-volt-700">
        <Plus className="size-4" /> Sətir əlavə et
      </button>
    </div>
  );
}
