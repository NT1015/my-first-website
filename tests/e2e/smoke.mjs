/**
 * End-to-end smoke test against a running server.
 *   BASE_URL=http://localhost:3000 ADMIN_EMAIL=... ADMIN_PASSWORD=... npm run test:e2e
 * Without ADMIN_PASSWORD it reads .data/ADMIN_CREDENTIALS.txt (local database).
 */
import { chromium } from "playwright";
import fs from "node:fs";
import assert from "node:assert/strict";

const BASE = process.env.BASE_URL ?? "http://localhost:3000";
let email = process.env.ADMIN_EMAIL;
let password = process.env.ADMIN_PASSWORD;
if (!password && fs.existsSync(".data/ADMIN_CREDENTIALS.txt")) {
  const txt = fs.readFileSync(".data/ADMIN_CREDENTIALS.txt", "utf8");
  email = txt.match(/Email: (.+)/)?.[1].trim();
  password = txt.match(/Password: (.+)/)?.[1].trim();
}

const results = [];
async function step(name, fn) {
  try {
    await fn();
    results.push(["ok", name]);
    console.log(`  ✓ ${name}`);
  } catch (err) {
    results.push(["fail", name]);
    console.log(`  ✗ ${name}\n    ${String(err?.message ?? err).split("\n").slice(0, 4).join("\n    ")}`);
  }
}

const stamp = Date.now();
const browser = await chromium.launch();
const ctx = await browser.newContext({ locale: "ru-RU" });
const page = await ctx.newPage();
const pageErrors = [];
page.on("pageerror", (e) => pageErrors.push(e.message));
page.on("dialog", (d) => d.accept());

console.log(`Smoke test: ${BASE}`);

await step("root redirects by Accept-Language (ru)", async () => {
  await page.goto(BASE + "/");
  assert.match(page.url(), /\/ru$/);
  assert.equal(await page.locator("html").getAttribute("lang"), "ru-RU");
});

await step("home page renders in all languages with hreflang", async () => {
  for (const [l, title] of [["az", "Etibarlı Enerji Həlləri"], ["ru", "Надёжные энергетические решения"], ["en", "Reliable Energy Solutions"]]) {
    await page.goto(`${BASE}/${l}`);
    assert.ok((await page.locator("h1").innerText()).includes(title), `h1 for ${l}`);
    const alt = await page.locator('link[rel="alternate"][hreflang]').count();
    assert.ok(alt >= 4, "hreflang links");
  }
});

await step("language choice is remembered", async () => {
  await page.goto(`${BASE}/en/about`);
  await page.goto(`${BASE}/`);
  assert.match(page.url(), /\/en$/);
});

await step("language switcher keeps the current page", async () => {
  await page.goto(`${BASE}/az/services`);
  await page.locator('header nav[aria-label] a[hreflang="ru"], div a[hreflang="ru"]').first().click();
  await page.waitForURL(/\/ru\/services/);
});

await step("catalog search, filters, sorting", async () => {
  await page.goto(`${BASE}/az/products`);
  const all = await page.locator("main ul li article").count();
  assert.ok(all >= 12, `products listed (${all})`);
  await page.goto(`${BASE}/az/products?q=TSL`);
  assert.equal(await page.locator("main ul li article").count(), 2);
  await page.goto(`${BASE}/az/products?power=630-2500&sort=powerDesc`);
  const first = await page.locator("main article h3").first().innerText();
  assert.match(first, /1600|2500|1250|1000|630/);
  await page.goto(`${BASE}/az/products/category/dry-type-transformers`);
  assert.equal(await page.locator("main ul li article").count(), 2);
});

await step("product page, specs table, PDF datasheet", async () => {
  await page.goto(`${BASE}/en/products/dm-tmg-1000-10`);
  assert.ok((await page.locator("table tbody tr").count()) > 8);
  const ld = await page.locator('script[type="application/ld+json"]').allInnerTexts();
  assert.ok(ld.some((t) => t.includes('"@type":"Product"')));
  const res = await page.request.get(`${BASE}/en/products/dm-tmg-1000-10/datasheet`);
  assert.equal(res.headers()["content-type"], "application/pdf");
  assert.ok((await res.body()).subarray(0, 5).toString() === "%PDF-");
});

let quoteId = "";
await step("quote form shows validation errors", async () => {
  await page.goto(`${BASE}/az/products/dm-tmg-1000-10`);
  await page.locator("#quote button[type=submit]").click();
  await page.locator("#q-fullName-error").waitFor();
  assert.ok(await page.locator("#q-email-error").isVisible());
});

await step("quote form submits and is stored", async () => {
  await page.fill("#q-fullName", `Test Müştəri ${stamp}`);
  await page.fill("#q-company", "Test MMC");
  await page.fill("#q-email", "buyer@example.com");
  await page.fill("#q-phone", "+994 50 123 45 67");
  await page.fill("#q-quantity", "3");
  await page.fill("#q-note", "Smoke test");
  await page.locator("#quote button[type=submit]").click();
  const status = page.locator('#quote [role="status"]');
  await status.waitFor();
  quoteId = (await status.innerText()).match(/#(\d+)/)?.[1] ?? "";
  assert.ok(quoteId, "request number shown");
});

await step("contact form submits", async () => {
  await page.goto(`${BASE}/en/contact`);
  await page.fill("#c-fullName", "Contact Test");
  await page.fill("#c-email", "contact@example.com");
  await page.fill("#c-subject", `Subject ${stamp}`);
  await page.fill("#c-message", "Hello, this is a smoke test message.");
  await page.locator("main form button[type=submit]").click();
  await page.locator('main [role="status"]').waitFor();
});

await step("SEO files", async () => {
  const sm = await page.request.get(`${BASE}/sitemap.xml`);
  const xml = await sm.text();
  assert.ok(xml.includes("/az/products/dm-tmg-1000-10") && xml.includes("hreflang"));
  const rb = await (await page.request.get(`${BASE}/robots.txt`)).text();
  assert.ok(rb.includes("Disallow: /admin") && rb.includes("Sitemap:"));
});

await step("unknown pages return 404", async () => {
  const r = await page.request.get(`${BASE}/az/products/does-not-exist`);
  assert.equal(r.status(), 404);
});

await step("admin is protected", async () => {
  await page.goto(`${BASE}/admin/products`);
  assert.match(page.url(), /\/admin\/login$/);
  const r = await page.request.post(`${BASE}/api/admin/upload`, { multipart: { file: { name: "x.png", mimeType: "image/png", buffer: Buffer.from("x") } } });
  assert.equal(r.status(), 401);
});

await step("admin login rejects a wrong password", async () => {
  await page.fill("#email", email ?? "admin@example.com");
  await page.fill("#password", "wrong-password");
  await page.click("button[type=submit]");
  await page.locator('[role="alert"]').waitFor();
});

if (!password) {
  console.log("  - admin flow skipped (no credentials)");
} else {
  await step("admin login", async () => {
    await page.goto(`${BASE}/admin/login`);
    await page.fill("#email", email);
    await page.fill("#password", password);
    await page.click("button[type=submit]");
    await page.waitForURL(/\/admin$/, { waitUntil: "commit" });
  });

  await step("quote appears in admin and status can be changed", async () => {
    await page.goto(`${BASE}/admin/quotes/${quoteId}`);
    assert.ok((await page.locator("main").innerText()).includes(`Test Müştəri ${stamp}`));
    await page.selectOption("#f-status", "in_progress");
    await page.fill("#f-adminNote", "Called the client");
    await page.click("main form button[type=submit]");
    await page.locator('main [role="status"]').waitFor();
    await page.reload();
    assert.equal(await page.locator("#f-status").inputValue(), "in_progress");
  });

  await step("CSV export", async () => {
    const r = await page.request.get(`${BASE}/api/admin/quotes.csv`);
    assert.equal(r.status(), 200);
    assert.ok((await r.text()).includes(`Test Müştəri ${stamp}`));
  });

  await step("admin creates a product with an uploaded image", async () => {
    await page.goto(`${BASE}/admin/products/new`);
    await page.fill("#f-model", `E2E-${stamp}`);
    await page.selectOption("#f-categoryId", { index: 1 });
    await page.fill('input[name="name.az"]', `Test məhsul ${stamp}`);
    await page.locator('button[role="tab"]:has-text("RU")').first().click();
    await page.fill('input[name="name.ru"]', `Тестовый товар ${stamp}`);
    await page.fill("#f-powerKva", "800");
    // 1x1 PNG
    const png = Buffer.from("iVBORw0KGgoAAAANSUhEUgAAAAEAAAABCAYAAAAfFcSJAAAADUlEQVR42mP8z8BQDwAEhQGAhKmMIQAAAABJRU5ErkJggg==", "base64");
    await page.locator('input[type=file][multiple]').setInputFiles({ name: "p.png", mimeType: "image/png", buffer: png });
    await page.locator('li img').first().waitFor();
    await page.locator('input[aria-label="Parametr AZ 1"]').fill("Nominal güc");
    await page.locator('input[aria-label="Dəyər 1"]').fill("800 kVA");
    await page.click("main form button[type=submit]");
    await page.waitForURL(/\/admin\/products\?saved=1/);
    await page.goto(`${BASE}/ru/products?q=E2E-${stamp}`);
    assert.ok((await page.locator("main article h3").first().innerText()).includes(`Тестовый товар ${stamp}`));
  });

  await step("admin rejects a non-image upload", async () => {
    const r = await page.request.post(`${BASE}/api/admin/upload`, {
      headers: { origin: BASE },
      multipart: { kind: "image", file: { name: "evil.png", mimeType: "image/png", buffer: Buffer.from("<script>alert(1)</script>") } },
    });
    assert.equal(r.status(), 415);
  });

  await step("interface translation override is applied", async () => {
    await page.goto(`${BASE}/admin/translations?section=nav`);
    await page.fill('input[name="nav.requestQuote::en"]', `Get price ${stamp}`);
    await page.click("main form button[type=submit]");
    await page.locator('main [role="status"]').waitFor();
    await page.goto(`${BASE}/en`);
    assert.ok((await page.locator("header").innerText()).includes(`Get price ${stamp}`));
    await page.goto(`${BASE}/admin/translations?section=nav`);
    await page.click("text=Bölməni standart mətnlərə qaytar");
    await page.waitForURL(/reset=1/);
  });

  const editorEmail = `editor-${stamp}@example.com`;
  const editorPassword = `Editor-${stamp}`;
  await step("owner creates an editor user", async () => {
    await page.goto(`${BASE}/admin/users/new`);
    await page.fill("#f-name", "E2E Editor");
    await page.fill("#f-email", editorEmail);
    await page.selectOption("#f-role", "editor");
    await page.fill("#f-password", editorPassword);
    await page.click("main form button[type=submit]");
    await page.waitForFunction(() => location.pathname === "/admin/users" && location.search.includes("saved=1"));
    assert.ok((await page.locator("main").innerText()).includes(editorEmail));
  });

  await step("editor sees content but not settings, translations or users", async () => {
    const ectx = await browser.newContext();
    const ep = await ectx.newPage();
    ep.on("pageerror", (e) => pageErrors.push(e.message));
    await ep.goto(`${BASE}/admin/login`);
    await ep.fill("#email", editorEmail);
    await ep.fill("#password", editorPassword);
    await ep.click("button[type=submit]");
    await ep.waitForURL(/\/admin$/, { waitUntil: "commit" });
    const nav = await ep.locator("aside nav").innerText();
    assert.ok(nav.includes("Məhsullar") && nav.includes("Qiymət sorğuları"));
    assert.ok(!nav.includes("Şirkət və əlaqə") && !nav.includes("İstifadəçilər") && !nav.includes("tərcümələri"));
    for (const path of ["/admin/settings", "/admin/users", "/admin/translations"]) {
      await ep.goto(`${BASE}${path}`);
      assert.match(ep.url(), /\/admin\?denied=1$/, path);
    }
    await ep.goto(`${BASE}/admin/products`);
    assert.ok((await ep.locator("main").innerText()).includes(`E2E-${stamp}`));
    const r = await ep.request.post(`${BASE}/api/admin/upload`, {
      headers: { origin: BASE },
      multipart: { kind: "image", file: { name: "p.png", mimeType: "image/png", buffer: Buffer.from("iVBORw0KGgoAAAANSUhEUgAAAAEAAAABCAYAAAAfFcSJAAAADUlEQVR42mP8z8BQDwAEhQGAhKmMIQAAAABJRU5ErkJggg==", "base64") } },
    });
    assert.equal(r.status(), 200);
    await ectx.close();
  });

  await step("owner deactivates the editor, who can no longer sign in", async () => {
    await page.goto(`${BASE}/admin/users`);
    await page.locator("main table a", { hasText: "E2E Editor" }).first().click();
    await page.waitForFunction(() => /\/admin\/users\/\d+$/.test(location.pathname));
    await page.uncheck('input[name="active"]');
    await page.click('main form button[type=submit]:has-text("Yadda saxla")');
    await page.waitForFunction(() => location.pathname === "/admin/users" && location.search.includes("saved=1"));
    const ectx = await browser.newContext();
    const ep = await ectx.newPage();
    await ep.goto(`${BASE}/admin/login`);
    await ep.fill("#email", editorEmail);
    await ep.fill("#password", editorPassword);
    await ep.click("button[type=submit]");
    await ep.locator('[role="alert"]').waitFor();
    assert.ok(ep.url().includes("/admin/login"));
    await ectx.close();
    await page.goto(`${BASE}/admin/users`);
    await page.locator("main table a", { hasText: "E2E Editor" }).first().click();
    await page.waitForFunction(() => /\/admin\/users\/\d+$/.test(location.pathname));
    await page.click('main header button:has-text("Sil"), main button:text-is("Sil")');
    await page.waitForFunction(() => location.search.includes("deleted=1"));
  });

  await step("logout", async () => {
    await page.goto(`${BASE}/admin`);
    await page.click("text=Çıxış");
    await page.waitForURL(/\/admin\/login/);
  });
}

await step("no client-side errors", async () => {
  assert.deepEqual(pageErrors, []);
});

await browser.close();
const failed = results.filter((r) => r[0] === "fail");
console.log(`\n${results.length - failed.length}/${results.length} passed`);
process.exit(failed.length ? 1 : 0);
