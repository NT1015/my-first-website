import Link from "next/link";
import type { ComponentProps, ReactNode } from "react";
import { ArrowRight } from "lucide-react";

type Variant = "primary" | "secondary" | "light" | "outline-light" | "link";

const base =
  "inline-flex items-center justify-center gap-2.5 rounded-sm text-[0.95rem] font-medium transition-colors duration-150 disabled:cursor-not-allowed disabled:opacity-60 whitespace-nowrap";
const sizes = "h-12 px-6";
const variants: Record<Variant, string> = {
  primary: `${sizes} bg-volt-500 text-white hover:bg-volt-600 active:bg-volt-700`,
  secondary: `${sizes} border border-navy-900 text-navy-900 hover:bg-navy-900 hover:text-white`,
  light: `${sizes} bg-white text-navy-900 hover:bg-steel-100`,
  "outline-light": `${sizes} border border-white/40 text-white hover:border-white hover:bg-white/10`,
  link: "text-volt-600 hover:text-volt-700 underline-offset-4 hover:underline",
};

export function buttonClass(variant: Variant = "primary", extra = "") {
  return `${base} ${variants[variant]} ${extra}`.trim();
}

type LinkProps = ComponentProps<typeof Link> & { variant?: Variant; arrow?: boolean; children: ReactNode };

export function ButtonLink({ variant = "primary", arrow, className = "", children, ...props }: LinkProps) {
  return (
    <Link className={buttonClass(variant, className)} {...props}>
      {children}
      {arrow && <ArrowRight aria-hidden className="size-4" strokeWidth={1.75} />}
    </Link>
  );
}

type BtnProps = ComponentProps<"button"> & { variant?: Variant };

export function Button({ variant = "primary", className = "", ...props }: BtnProps) {
  return <button className={buttonClass(variant, className)} {...props} />;
}
