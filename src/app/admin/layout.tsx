import type { Metadata } from "next";
import { IBM_Plex_Mono, IBM_Plex_Sans } from "next/font/google";
import type { ReactNode } from "react";
import "@/styles/globals.css";

const sans = IBM_Plex_Sans({ subsets: ["latin", "latin-ext", "cyrillic"], weight: ["400", "500", "600"], variable: "--font-plex-sans" });
const mono = IBM_Plex_Mono({ subsets: ["latin", "latin-ext"], weight: ["400", "500"], variable: "--font-plex-mono" });

export const metadata: Metadata = {
  title: { default: "Admin panel", template: "%s | Admin panel" },
  robots: { index: false, follow: false },
  icons: { icon: "/icon.svg" },
};

export const dynamic = "force-dynamic";

export default function AdminRootLayout({ children }: { children: ReactNode }) {
  return (
    <html lang="az" className={`${sans.variable} ${mono.variable}`}>
      <body className="min-h-dvh bg-steel-50">{children}</body>
    </html>
  );
}
