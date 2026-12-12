// Checks the admin role matrix: only owners manage users/settings, viewers change nothing.
import { test } from "node:test";
import assert from "node:assert/strict";
import { execFileSync } from "node:child_process";

test("role permissions", () => {
  const out = execFileSync("npx", ["tsx", "-e", `
    import { ADMIN_ROLES, ADMIN_SECTIONS, can, canUpload } from "./src/lib/auth/permissions";
    const r = {};
    for (const role of ADMIN_ROLES) r[role] = { view: ADMIN_SECTIONS.filter((s) => can(role, s, "view")), edit: ADMIN_SECTIONS.filter((s) => can(role, s, "edit")), upload: canUpload(role) };
    r.unknown = { view: ADMIN_SECTIONS.filter((s) => can("hacker", s)) };
    console.log(JSON.stringify(r));
  `], { encoding: "utf8" });
  const r = JSON.parse(out);
  assert.equal(r.owner.edit.length, r.owner.view.length);
  assert.ok(r.owner.edit.includes("users") && r.owner.edit.includes("settings"));
  for (const role of ["editor", "sales", "viewer"]) {
    assert.ok(!r[role].edit.includes("users") && !r[role].view.includes("users"), role);
    assert.ok(!r[role].edit.includes("settings") && !r[role].edit.includes("translations"), role);
    for (const s of r[role].edit) assert.ok(r[role].view.includes(s), `${role} can edit but not view ${s}`);
  }
  assert.deepEqual(r.editor.edit.sort(), ["banners", "brands", "categories", "messages", "products", "projects", "quotes"]);
  assert.deepEqual(r.sales.edit.sort(), ["messages", "quotes"]);
  assert.equal(r.sales.upload, false);
  assert.equal(r.editor.upload, true);
  assert.deepEqual(r.viewer.edit, []);
  assert.deepEqual(r.unknown.view, []);
});
