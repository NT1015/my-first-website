/** Wordmark with a transformer symbol (two coupled windings). */
export function Logo({ mark, tone = "dark" }: { mark: string; tone?: "dark" | "light" }) {
  const color = tone === "dark" ? "text-navy-900" : "text-white";
  return (
    <span className={`flex items-center gap-3 ${color}`}>
      <svg viewBox="0 0 40 28" className="h-7 w-10 shrink-0" fill="none" aria-hidden>
        <circle cx="14" cy="14" r="11" stroke="currentColor" strokeWidth="2.25" />
        <circle cx="26" cy="14" r="11" stroke="var(--color-volt-500)" strokeWidth="2.25" />
      </svg>
      <span className="text-[1.05rem] leading-none font-semibold tracking-[0.08em] whitespace-nowrap">{mark}</span>
    </span>
  );
}
