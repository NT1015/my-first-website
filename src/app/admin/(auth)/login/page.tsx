import type { Metadata } from "next";
import { redirect } from "next/navigation";
import { Logo } from "@/components/site/logo";
import { getCurrentAdmin } from "@/lib/auth/session";
import { getSiteSettings } from "@/lib/queries";
import { LoginForm } from "./login-form";

export const metadata: Metadata = { title: "Giriş" };

export default async function LoginPage() {
  if (await getCurrentAdmin()) redirect("/admin");
  const settings = await getSiteSettings();
  return (
    <main className="flex min-h-dvh items-center justify-center px-5 py-16">
      <div className="w-full max-w-sm">
        <div className="mb-8 flex justify-center"><Logo mark={settings.brandMark} /></div>
        <div className="border border-steel-200 bg-white p-8">
          <h1 className="text-xl font-semibold">Admin panelə giriş</h1>
          <p className="mt-1 text-sm text-steel-500">Sayt məzmununu və sorğuları idarə etmək üçün daxil olun.</p>
          <LoginForm />
        </div>
      </div>
    </main>
  );
}
