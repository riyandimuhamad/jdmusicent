import AxeBuilder from "@axe-core/playwright";
import { expect, test } from "@playwright/test";

/**
 * WCAG 2.1 AA checks (contrast, labels, names) with axe-core on public pages and the
 * admin panel. Runs against the in-memory dev database, so admin uses the dev login.
 */
const WCAG = ["wcag2a", "wcag2aa", "wcag21a", "wcag21aa"];

async function expectNoViolations(page) {
  // Wait for reveal animations to settle so colours are final.
  await page.emulateMedia({ reducedMotion: "reduce" });
  await page.waitForTimeout(600);
  const { violations } = await new AxeBuilder({ page }).withTags(WCAG).analyze();
  const summary = violations.map((v) => `${v.id} (${v.nodes.length}): ${v.nodes[0]?.target.join(" ")}`);
  expect(summary, summary.join("\n")).toEqual([]);
}

test.describe("Aksesibilitas", () => {
  for (const path of ["/", "/booking", "/undangan", "/undangan/booking", "/pricelist", "/privasi", "/demo/nasional-ivory-pearl"]) {
    test(`halaman publik ${path}`, async ({ page }) => {
      await page.goto(path);
      await expectNoViolations(page);
    });
  }

  test("tautan lewati ke konten muncul di Tab pertama", async ({ page }) => {
    await page.goto("/");
    await page.keyboard.press("Tab");
    await expect(page.getByRole("link", { name: "Lewati ke konten" })).toBeFocused();
  });

  test("panel admin", async ({ page }) => {
    await page.goto("/admin/login");
    await expectNoViolations(page);
    await page.fill("#admin-username", process.env.DEV_ADMIN_USERNAME || "admin");
    await page.fill("#admin-password", process.env.DEV_ADMIN_PASSWORD || "admin-lokal-123");
    await page.click("button[type=submit]");
    await page.waitForURL((u) => !u.pathname.endsWith("/login"));
    for (const path of ["/admin", "/admin/bookings", "/admin/clients", "/admin/guests", "/admin/broadcast", "/admin/analytics", "/admin/content", "/admin/settings", "/admin/errors", "/admin/backups", "/admin/users"]) {
      await page.goto(path);
      await page.waitForLoadState("networkidle");
      await expectNoViolations(page);
    }
  });
});
