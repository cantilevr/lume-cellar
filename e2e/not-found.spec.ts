import AxeBuilder from "@axe-core/playwright";
import { expect, test } from "@playwright/test";

for (const { locale, lang, title, catalogue } of [
  {
    locale: "pt-PT",
    lang: "pt-PT",
    title: "Página não encontrada",
    catalogue: "Este catálogo não existe",
  },
  {
    locale: "en-GB",
    lang: "en-GB",
    title: "Page not found",
    catalogue: "This catalogue doesn't exist",
  },
]) {
  test.describe(`in ${locale}`, () => {
    test.use({ locale });

    for (const path of ["/", "/quinta-x/a-wine/more", "/%E0"]) {
      test(`${path} answers 404 "${title}", noindex`, async ({ page }) => {
        const response = await page.goto(path);

        expect(response?.status()).toBe(404);
        await expect(page.getByRole("heading", { name: title })).toBeVisible();
        await expect(page).toHaveTitle(title);
        await expect(page.locator("html")).toHaveAttribute("lang", lang);
        await expect(page.locator('meta[name="robots"]')).toHaveAttribute("content", "noindex");
      });
    }

    test(`an address no seller has answers 404 "${catalogue}", noindex`, async ({ page }) => {
      const response = await page.goto("/quinta-x");

      expect(response?.status()).toBe(404);
      await expect(page.getByRole("heading", { name: catalogue })).toBeVisible();
      await expect(page.getByRole("banner")).toHaveCount(0);
      await expect(page).toHaveTitle(catalogue);
      await expect(page.locator("html")).toHaveAttribute("lang", lang);
      await expect(page.locator('meta[name="robots"]')).toHaveAttribute("content", "noindex");
    });
  });
}

test(`"This catalogue doesn't exist" has no axe violations`, async ({ page }) => {
  await page.goto("/quinta-x");

  const { violations } = await new AxeBuilder({ page }).analyze();

  expect(violations.map(({ id, help }) => `${id}: ${help}`)).toEqual([]);
});

test.describe("without JavaScript", () => {
  test.use({ javaScriptEnabled: false });

  test("an address no seller has answers 404, noindex, from the server", async ({ page }) => {
    const response = await page.goto("/quinta-x");

    expect(response?.status()).toBe(404);
    await expect(page.locator('meta[name="robots"]')).toHaveAttribute("content", "noindex");
  });
});

test("an address in another case redirects 308 to its lowercase form", async ({ request }) => {
  const response = await request.get("/Quinta-X?lang=en", { maxRedirects: 0 });

  expect(response.status()).toBe(308);
  expect(response.headers()["location"]).toBe("/quinta-x?lang=en");
});

test("a percent-encoded address redirects 308 to its normal form", async ({ request }) => {
  const response = await request.get("/Quinta%2DX?lang=en", { maxRedirects: 0 });

  expect(response.status()).toBe(308);
  expect(response.headers()["location"]).toBe("/quinta-x?lang=en");
});

test('"Page not found" has no axe violations', async ({ page }) => {
  await page.goto("/");

  const { violations } = await new AxeBuilder({ page }).analyze();

  expect(violations.map(({ id, help }) => `${id}: ${help}`)).toEqual([]);
});
