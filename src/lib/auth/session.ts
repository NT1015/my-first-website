import "server-only";
import { eq } from "drizzle-orm";
import { cookies } from "next/headers";
import { redirect } from "next/navigation";
import { cache } from "react";
import { getDb, schema } from "@/db";
import { can, isAdminRole, type AccessMode, type AdminRole, type AdminSection } from "./permissions";
import { SESSION_COOKIE, SESSION_TTL_SECONDS, signSession, verifySessionToken } from "./token";

export async function createSession(user: { id: number; sessionVersion: number }) {
  const token = await signSession({ sub: String(user.id), v: user.sessionVersion });
  const store = await cookies();
  store.set(SESSION_COOKIE, token, {
    httpOnly: true,
    secure: process.env.NODE_ENV === "production",
    sameSite: "lax",
    path: "/",
    maxAge: SESSION_TTL_SECONDS,
  });
}

export async function destroySession() {
  const store = await cookies();
  store.delete(SESSION_COOKIE);
}

/** The signed-in admin, re-validated against the database on every request. */
export const getCurrentAdmin = cache(async () => {
  const store = await cookies();
  const payload = await verifySessionToken(store.get(SESSION_COOKIE)?.value);
  if (!payload) return null;
  const db = await getDb();
  const [user] = await db
    .select({
      id: schema.adminUsers.id,
      email: schema.adminUsers.email,
      name: schema.adminUsers.name,
      sessionVersion: schema.adminUsers.sessionVersion,
      role: schema.adminUsers.role,
      active: schema.adminUsers.active,
    })
    .from(schema.adminUsers)
    .where(eq(schema.adminUsers.id, Number(payload.sub)))
    .limit(1);
  if (!user || !user.active || user.sessionVersion !== payload.v || !isAdminRole(user.role)) return null;
  return { ...user, role: user.role as AdminRole };
});

/** Use at the top of every admin page and server action. */
export async function requireAdmin() {
  const user = await getCurrentAdmin();
  if (!user) redirect("/admin/login");
  return user;
}

/** For admin pages: redirects to the dashboard when the role may not open this section. */
export async function requireAccess(section: AdminSection, mode: AccessMode = "view") {
  const user = await requireAdmin();
  if (!can(user.role, section, mode)) redirect("/admin?denied=1");
  return user;
}

/** For server actions: the admin if allowed, otherwise null (callers return an error). */
export async function allowedAdmin(section: AdminSection, mode: AccessMode = "edit") {
  const user = await requireAdmin();
  return can(user.role, section, mode) ? user : null;
}
