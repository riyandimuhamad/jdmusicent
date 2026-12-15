import { expect, test } from "@playwright/test";
import themes from "../src/data/themes.json" with { type: "json" };

test.describe("Paket undangan", () => {
  test("katalog menampilkan perbandingan tiga paket", async ({ page }) => {
    await page.goto("/undangan#paket");
    const table = page.locator("#paket table");
    await expect(table).toBeVisible();
    for (const name of ["Premium", "Eksklusif", "Luxury"]) {
      await expect(table.getByText(name, { exact: true })).toBeVisible();
    }
    await expect(table.getByText("15 foto")).toBeVisible();
  });

  test("form pesanan menyesuaikan isi dengan paket", async ({ page }) => {
    await page.goto("/undangan/booking?paket=premium");
    // Premium: lagu dipilih dari daftar, satu rekening saja.
    await expect(page.locator('select[name="bgmTitle"]')).toHaveCount(1);
    await expect(page.locator('input[name="bank2Account"]')).toHaveCount(0);
    await expect(page.getByRole("radiogroup", { name: "Pilihan bentuk bingkai foto mempelai" })).toHaveCount(0);

    await page.getByRole("radio", { name: /Eksklusif/ }).click();
    const frameGroup = page.getByRole("radiogroup", { name: "Pilihan bentuk bingkai foto mempelai" });
    await expect(frameGroup).toBeVisible();
    await expect(frameGroup.getByRole("radio", { name: /Kelopak bunga/i })).toBeDisabled();

    await page.getByRole("radio", { name: /Luxury/ }).click();
    await expect(frameGroup.getByRole("radio", { name: /Kelopak bunga/i })).toBeEnabled();
    await expect(page.locator('input[name="bank3Account"]')).toHaveCount(1);
    await expect(page.locator('input[name="giftAddress"]')).toHaveCount(1);
  });

  test("demo undangan mengikuti paket", async ({ page }) => {
    const themePath = `/demo/${themes[0].id}`;

    await page.goto(`${themePath}?paket=premium`);
    await page.getByRole("button", { name: /Buka undangan/i }).first().click();
    await expect(page.locator("#acara")).toBeVisible();
    await expect(page.locator("#kisah")).toHaveCount(0);

    await page.goto(`${themePath}?paket=eksklusif`);
    await page.getByRole("button", { name: /Buka undangan/i }).first().click();
    await expect(page.locator("#kisah")).toHaveCount(1);
  });
});
