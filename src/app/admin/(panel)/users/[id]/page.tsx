import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { eq } from "drizzle-orm";
import { getDb, schema } from "@/db";
import { AdminForm } from "@/components/admin/admin-form";
import { Checkbox, FormSection, SelectField, TextField } from "@/components/admin/fields";
import { ConfirmSubmit } from "@/components/admin/confirm-submit";
import { AdminHeader, adminBtn } from "@/components/admin/ui";
import { deleteUserAction, saveUserAction } from "@/lib/actions/admin";
import { requireAccess } from "@/lib/auth/session";
import { ADMIN_ROLES, ROLE_LABELS } from "@/lib/auth/permissions";

export const metadata: Metadata = { title: "İstifadəçi" };

export default async function UserEdit({ params }: { params: Promise<{ id: string }> }) {
  const me = await requireAccess("users");
  const { id } = await params;
  const isNew = id === "new";
  const db = await getDb();
  const [user] = isNew
    ? [undefined]
    : await db
        .select({ id: schema.adminUsers.id, name: schema.adminUsers.name, email: schema.adminUsers.email, role: schema.adminUsers.role, active: schema.adminUsers.active })
        .from(schema.adminUsers)
        .where(eq(schema.adminUsers.id, Number(id) || 0));
  if (!isNew && !user) notFound();
  const isSelf = user?.id === me.id;
  return (
    <>
      <AdminHeader
        title={user?.name ?? "Yeni istifadəçi"}
        back={{ href: "/admin/users", label: "İstifadəçilər" }}
        actions={user && !isSelf && (
          <form action={deleteUserAction}>
            <input type="hidden" name="id" value={user.id} />
            <ConfirmSubmit message="İstifadəçi silinsin? O, admin panelə daha girə bilməyəcək." className={adminBtn.danger}>Sil</ConfirmSubmit>
          </form>
        )}
      />
      <AdminForm action={saveUserAction} successMessage="Yadda saxlanıldı.">
        {user && <input type="hidden" name="id" value={user.id} />}
        <FormSection title="Hesab" description={isSelf ? "Öz rolunuzu və statusunuzu burada dəyişə bilməzsiniz." : "Rol, status və ya şifrə dəyişəndə istifadəçinin açıq sessiyaları bağlanır."}>
          <div className="grid gap-5 sm:grid-cols-2">
            <TextField label="Ad" name="name" defaultValue={user?.name} required />
            <TextField label="E-mail (giriş üçün)" name="email" type="email" autoComplete="off" defaultValue={user?.email} required />
            {isSelf ? (
              <input type="hidden" name="role" value={user.role} />
            ) : (
              <SelectField label="Rol" name="role" defaultValue={user?.role ?? "editor"} options={ADMIN_ROLES.map((r) => ({ value: r, label: ROLE_LABELS[r] }))} required />
            )}
            <TextField
              label={user ? "Yeni şifrə" : "Şifrə"}
              name="password"
              type="password"
              autoComplete="new-password"
              required={!user}
              hint={user ? "Dəyişmək istəmirsinizsə boş buraxın. Ən azı 10 simvol." : "Ən azı 10 simvol. İstifadəçiyə təhlükəsiz yolla çatdırın."}
            />
          </div>
          {isSelf ? <input type="hidden" name="active" value="on" /> : <Checkbox label="Aktiv (panelə girə bilər)" name="active" defaultChecked={user?.active ?? true} />}
        </FormSection>
      </AdminForm>
    </>
  );
}
