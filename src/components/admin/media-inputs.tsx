"use client";

import { useRef, useState } from "react";
import { ArrowDown, ArrowUp, FileText, ImagePlus, Link2, Trash2, Upload } from "lucide-react";

async function uploadFile(file: File, kind: "image" | "document"): Promise<string> {
  const fd = new FormData();
  fd.append("file", file);
  fd.append("kind", kind);
  const res = await fetch("/api/admin/upload", { method: "POST", body: fd });
  const data = (await res.json().catch(() => ({}))) as { url?: string; error?: string };
  if (!res.ok || !data.url) throw new Error(data.error ?? "Yükləmə alınmadı.");
  return data.url;
}

function Preview({ src }: { src: string }) {
  // Plain <img> in the admin: arbitrary URLs must be previewable without next/image host config.
  // eslint-disable-next-line @next/next/no-img-element
  return <img src={src} alt="" className="size-full object-cover" loading="lazy" />;
}

/** Ordered image list: upload files or paste URLs. Submitted as JSON in a hidden input. */
export function ImageListInput({ name, label, defaultValue, max = 12 }: { name: string; label: string; defaultValue: string[]; max?: number }) {
  const [images, setImages] = useState<string[]>(defaultValue);
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [url, setUrl] = useState("");
  const fileRef = useRef<HTMLInputElement>(null);

  const onFiles = async (files: FileList | null) => {
    if (!files?.length) return;
    setBusy(true);
    setError(null);
    try {
      const uploaded: string[] = [];
      for (const f of Array.from(files).slice(0, max - images.length)) uploaded.push(await uploadFile(f, "image"));
      setImages((prev) => [...prev, ...uploaded]);
    } catch (e) {
      setError((e as Error).message);
    } finally {
      setBusy(false);
      if (fileRef.current) fileRef.current.value = "";
    }
  };
  const move = (i: number, d: -1 | 1) =>
    setImages((prev) => {
      const next = [...prev];
      const j = i + d;
      if (j < 0 || j >= next.length) return prev;
      [next[i], next[j]] = [next[j], next[i]];
      return next;
    });

  return (
    <div>
      <span className="field-label">{label}</span>
      <input type="hidden" name={name} value={JSON.stringify(images)} />
      {images.length > 0 && (
        <ul className="mb-3 grid grid-cols-2 gap-3 sm:grid-cols-3 xl:grid-cols-4">
          {images.map((src, i) => (
            <li key={src + i} className="border border-steel-200 bg-white">
              <div className="relative aspect-[4/3] bg-steel-100">
                <Preview src={src} />
                {i === 0 && <span className="absolute top-2 left-2 bg-navy-900 px-1.5 py-0.5 text-[0.65rem] text-white">Əsas</span>}
              </div>
              <div className="flex items-center justify-between gap-1 p-1.5">
                <div className="flex gap-1">
                  <button type="button" onClick={() => move(i, -1)} disabled={i === 0} aria-label="Yuxarı" className="p-1.5 text-steel-500 hover:text-navy-900 disabled:opacity-30"><ArrowUp className="size-3.5" /></button>
                  <button type="button" onClick={() => move(i, 1)} disabled={i === images.length - 1} aria-label="Aşağı" className="p-1.5 text-steel-500 hover:text-navy-900 disabled:opacity-30"><ArrowDown className="size-3.5" /></button>
                </div>
                <button type="button" onClick={() => setImages((p) => p.filter((_, j) => j !== i))} aria-label="Sil" className="p-1.5 text-red-600 hover:text-red-800"><Trash2 className="size-3.5" /></button>
              </div>
            </li>
          ))}
        </ul>
      )}
      {images.length < max && (
        <div className="flex flex-col gap-2 sm:flex-row">
          <label className={`inline-flex h-10 cursor-pointer items-center gap-2 border border-dashed border-steel-400 bg-white px-4 text-sm text-steel-700 hover:border-navy-900 ${busy ? "opacity-60" : ""}`}>
            <ImagePlus className="size-4" strokeWidth={1.75} />
            {busy ? "Yüklənir..." : "Şəkil yüklə"}
            <input ref={fileRef} type="file" accept="image/jpeg,image/png,image/webp,image/avif" multiple className="sr-only" disabled={busy} onChange={(e) => onFiles(e.target.files)} />
          </label>
          <div className="flex flex-1 gap-2">
            <input type="url" value={url} onChange={(e) => setUrl(e.target.value)} placeholder="və ya şəkil URL-i: https://..." className="field-input h-10 py-0 text-sm" aria-label="Şəkil URL-i" />
            <button
              type="button"
              className="inline-flex h-10 shrink-0 items-center gap-1.5 border border-steel-300 bg-white px-3 text-sm whitespace-nowrap hover:border-navy-900"
              onClick={() => {
                if (/^https?:\/\//.test(url.trim())) {
                  setImages((p) => [...p, url.trim()]);
                  setUrl("");
                }
              }}
            >
              <Link2 className="size-4" strokeWidth={1.75} /> Əlavə et
            </button>
          </div>
        </div>
      )}
      <p className="mt-1.5 text-xs text-steel-500">JPG, PNG, WebP və ya AVIF, maks. 8 MB. Sayt şəkilləri avtomatik WebP/AVIF formatında optimallaşdırır.</p>
      {error && <p className="field-error">{error}</p>}
    </div>
  );
}

/** Single file (image or PDF) chosen by upload or URL. */
export function SingleFileInput({ name, label, defaultValue, kind, hint }: { name: string; label: string; defaultValue?: string | null; kind: "image" | "document"; hint?: string }) {
  const [value, setValue] = useState(defaultValue ?? "");
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const onFile = async (file?: File) => {
    if (!file) return;
    setBusy(true);
    setError(null);
    try {
      setValue(await uploadFile(file, kind));
    } catch (e) {
      setError((e as Error).message);
    } finally {
      setBusy(false);
    }
  };
  return (
    <div>
      <label className="field-label" htmlFor={`f-${name}`}>{label}</label>
      <div className="flex flex-col gap-2 sm:flex-row sm:items-center">
        {value && kind === "image" && (
          <div className="size-16 shrink-0 border border-steel-200 bg-steel-100"><Preview src={value} /></div>
        )}
        {value && kind === "document" && (
          <a href={value} target="_blank" rel="noopener noreferrer" className="flex size-16 shrink-0 items-center justify-center border border-steel-200 bg-steel-50 text-navy-900" title="Faylı aç">
            <FileText className="size-6" strokeWidth={1.5} />
          </a>
        )}
        <input id={`f-${name}`} name={name} value={value} onChange={(e) => setValue(e.target.value)} placeholder="https://... və ya fayl yükləyin" className="field-input h-10 py-0 text-sm" />
        <label className={`inline-flex h-10 shrink-0 cursor-pointer items-center gap-2 border border-steel-300 bg-white px-3 text-sm hover:border-navy-900 ${busy ? "opacity-60" : ""}`}>
          <Upload className="size-4" strokeWidth={1.75} /> {busy ? "Yüklənir..." : "Yüklə"}
          <input type="file" className="sr-only" disabled={busy} accept={kind === "image" ? "image/jpeg,image/png,image/webp,image/avif" : "application/pdf"} onChange={(e) => onFile(e.target.files?.[0])} />
        </label>
        {value && (
          <button type="button" onClick={() => setValue("")} className="inline-flex h-10 shrink-0 items-center px-2 text-sm text-red-600 hover:text-red-800">Sil</button>
        )}
      </div>
      {hint && <p className="mt-1.5 text-xs text-steel-500">{hint}</p>}
      {error && <p className="field-error">{error}</p>}
    </div>
  );
}
