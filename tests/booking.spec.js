import { expect, test } from "@playwright/test";

function futureIsoDate(daysAhead = 45) {
  const d = new Date();
  d.setDate(d.getDate() + daysAhead);
  const z = new Date(d.getTime() - d.getTimezoneOffset() * 60000);
  return z.toISOString().slice(0, 10);
}

test.describe("Alur booking & rute undangan", () => {
  test("validasi dan pengiriman booking live music + undangan", async ({ page }) => {
    await page.addInitScript(() => {
      window.__openedUrls = [];
      window.open = (url) => {
        window.__openedUrls.push(String(url));
        return null;
      };
    });

    await page.goto("/booking");
    await expect(page.getByRole("heading", { name: /Cek ketersediaan tanggal acara Anda/i })).toBeVisible();

    // Submit kosong -> validasi form muncul
    await page.getByRole("button", { name: /Kirim lewat WhatsApp/i }).first().click();
    await expect(page.getByText("Nama lengkap wajib diisi.")).toBeVisible();

    // Isi data pemesan & acara
    await page.locator('input[name="name"]').fill("Raka Pratama");
    await page.locator('input[name="whatsapp"]').fill("081234567890");
    await page.locator('input[name="date"]').fill(futureIsoDate(45));
    await page.locator('input[name="venue"]').fill("Gedung Merdeka, Bandung");

    // Pilih paket pertama di radiogroup
    const firstPkg = page.getByRole("radiogroup", { name: "Paket live music" }).getByRole("radio").first();
    await firstPkg.click();
    await expect(firstPkg).toHaveAttribute("aria-checked", "true");

    // Tambahkan catatan & kirim
    await page.locator('textarea[name="notes"]').fill("Lagu pembuka akustik romantis");
    const responsePromise = page.waitForResponse(
      (res) => res.url().includes("/api/public/bookings") && res.request().method() === "POST"
    );
    await page.getByRole("button", { name: /Kirim lewat WhatsApp/i }).first().click();
    const response = await responsePromise;
    expect(response.status()).toBe(201);

    const opened = await page.evaluate(() => window.__openedUrls);
    expect(opened.length).toBe(1);
    expect(opened[0]).toContain("https://wa.me/");
    expect(decodeURIComponent(opened[0])).toContain("Raka Pratama");
  });

  test("redirect permanen rute undangan lama ke /invite-wedding/[slug]", async ({ request }) => {
    const res = await request.get("/undangan/contoh-mempelai?to=Budi+Santoso", {
      maxRedirects: 0,
    });
    expect([301, 308]).toContain(res.status());
    expect(res.headers()["location"]).toContain("/invite-wedding/contoh-mempelai?to=Budi+Santoso");

    const res2 = await request.get("/invite-wedding-contoh-mempelai", {
      maxRedirects: 0,
    });
    expect([301, 308]).toContain(res2.status());
    expect(res2.headers()["location"]).toContain("/invite-wedding/contoh-mempelai");
  });
});
