import AxeBuilder from "@axe-core/playwright";
import { expect, test } from "@playwright/test";

for (const { locale, lang, title } of [
  { locale: "pt-PT", lang: "pt-PT", title: "Página não encontrada" },
  { locale: "en-GB", lang: "en-GB", title: "Page not found" },
]) {
  test.describe(`in ${locale}`, () => {
    test.use({ locale });

    for (const path of ["/", "/quinta-x", "/quinta-x/a-wine"]) {
      test(`${path} answers 404 "${title}", noindex`, async ({ page }) => {
        const response = await page.goto(path);

        expect(response?.status()).toBe(404);
        await expect(page.getByRole("heading", { name: title })).toBeVisible();
        await expect(page).toHaveTitle(title);
        await expect(page.locator("html")).toHaveAttribute("lang", lang);
        await expect(page.locator('meta[name="robots"]')).toHaveAttribute("content", "noindex");
      });
    }
  });
}

test('"Page not found" has no axe violations', async ({ page }) => {
  await page.goto("/");

  const { violations } = await new AxeBuilder({ page }).analyze();

  expect(violations.map(({ id, help }) => `${id}: ${help}`)).toEqual([]);
});
