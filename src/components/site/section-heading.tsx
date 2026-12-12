import type { ReactNode } from "react";

export function SectionHeading({
  index,
  eyebrow,
  title,
  text,
  action,
  tone = "dark",
  as: Tag = "h2",
}: {
  index?: string;
  eyebrow: string;
  title: string;
  text?: string;
  action?: ReactNode;
  tone?: "dark" | "light";
  as?: "h1" | "h2";
}) {
  const light = tone === "light";
  return (
    <div className="flex flex-col gap-6 md:flex-row md:items-end md:justify-between">
      <div className="max-w-3xl">
        <p className={`eyebrow flex items-center gap-3 ${light ? "text-volt-300" : ""}`}>
          {index && <span className={light ? "text-white/50" : "text-steel-400"}>{index}</span>}
          <span aria-hidden className={`h-px w-8 ${light ? "bg-white/30" : "bg-steel-300"}`} />
          {eyebrow}
        </p>
        <Tag className={`h-section mt-4 ${light ? "text-white" : ""}`}>{title}</Tag>
        {text && <p className={`mt-4 max-w-2xl text-[1.05rem] leading-relaxed ${light ? "text-white/70" : "text-steel-600"}`}>{text}</p>}
      </div>
      {action && <div className="shrink-0">{action}</div>}
    </div>
  );
}
