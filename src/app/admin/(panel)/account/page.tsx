import type { Metadata } from "next";
import { AdminForm } from "@/components/admin/admin-form";
import { FormSection, TextField } from "@/components/admin/fields";
import { AdminHeader } from "@/components/admin/ui";
import { changePasswordAction, updateProfileAction } from "@/lib/actions/admin";
import { requireAdmin } from "@/lib/auth/session";

export const metadata: Metadata = { title: "Hesab" };

export default async function AccountPage() {
  const admin = await requireAdmin();
  return (
    <>
      <AdminHeader title="Hesab" />
      <div className="space-y-10">
        <AdminForm action={updateProfileAction} successMessage="Profil yeniləndi.">
          <FormSection title="Profil">
            <div className="grid gap-5 sm:grid-cols-2">
              <TextField label="Ad" name="name" defaultValue={admin.name} />
              <TextField label="E-mail (giriş üçün)" name="email" type="email" defaultValue={admin.email} />
            </div>
          </FormSection>
        </AdminForm>
        <AdminForm action={changePasswordAction} submitLabel="Şifrəni dəyiş" successMessage="Şifrə dəyişdirildi. Digər cihazlardakı sessiyalar bağlandı.">
          <FormSection title="Şifrə" description="Ən azı 10 simvol.">
            <TextField label="Cari şifrə" name="current" type="password" />
            <div className="grid gap-5 sm:grid-cols-2">
              <TextField label="Yeni şifrə" name="next" type="password" />
              <TextField label="Yeni şifrənin təkrarı" name="confirm" type="password" />
            </div>
          </FormSection>
        </AdminForm>
      </div>
    </>
  );
}
