import type { SiteSettings } from "@/lib/site-settings";

const networks = {
  linkedin: { name: "LinkedIn", short: "in" },
  facebook: { name: "Facebook", short: "fb" },
  instagram: { name: "Instagram", short: "ig" },
  youtube: { name: "YouTube", short: "yt" },
} as const;

export function SocialLinks({ socials, className = "", tone = "light" }: { socials: SiteSettings["socials"]; className?: string; tone?: "light" | "dark" }) {
  const entries = (Object.keys(networks) as (keyof typeof networks)[]).filter((k) => /^https:\/\//.test(socials[k]));
  if (!entries.length) return null;
  return (
    <ul className={`flex gap-2 ${className}`}>
      {entries.map((k) => (
        <li key={k}>
          <a
            href={socials[k]}
            target="_blank"
            rel="noopener noreferrer"
            aria-label={networks[k].name}
            title={networks[k].name}
            className={`flex size-10 items-center justify-center border font-mono text-xs font-medium tracking-wide transition-colors ${
              tone === "light"
                ? "border-white/15 text-white/70 hover:border-white/40 hover:text-white"
                : "border-steel-200 text-steel-600 hover:border-navy-900 hover:text-navy-900"
            }`}
          >
            {networks[k].short}
          </a>
        </li>
      ))}
    </ul>
  );
}
