import AxeBuilder from "@axe-core/playwright";
import { expect, test } from "@playwright/test";

for (const { locale, lang, title, body, tryAgain } of [
  {
    locale: "pt-PT",
    lang: "pt-PT",
    title: "Algo correu mal",
    body: "Tente de novo daqui a pouco.",
    tryAgain: "Tentar de novo",
  },
  {
    locale: "en-GB",
    lang: "en-GB",
    title: "Something went wrong",
    body: "Try again in a moment.",
    tryAgain: "Try again",
  },
]) {
  test.describe(`in ${locale}`, () => {
    test.use({ locale });

    test(`a failure answers 500 "${title}", with "${tryAgain}", noindex`, async ({ page }) => {
      const response = await page.goto("/_fail");

      expect(response?.status()).toBe(500);
      await expect(page.getByRole("heading", { name: title })).toBeVisible();
      await expect(page.getByText(body)).toBeVisible();
      await expect(page.getByRole("button", { name: tryAgain })).toBeVisible();
      await expect(page).toHaveTitle(title);
      await expect(page.locator("html")).toHaveAttribute("lang", lang);
      await expect(page.locator('meta[name="robots"]')).toHaveAttribute("content", "noindex");
    });
  });
}

test('"Try again" asks the server for the page again, without reloading it', async ({ page }) => {
  await page.goto("/_fail");
  const button = page.getByRole("button");
  await expect(button).toBeVisible();

  let reloaded = false;
  page.on("load", () => (reloaded = true));
  const again = page.waitForRequest((request) => new URL(request.url()).pathname === "/_fail");
  await button.click();

  expect((await again).headers()["rsc"]).toBe("1");
  expect(reloaded).toBe(false);
  await expect(button).toBeVisible();
});

test("the error page has no axe violations", async ({ page }) => {
  await page.goto("/_fail");
  await expect(page.getByRole("button")).toBeVisible();

  const { violations } = await new AxeBuilder({ page }).analyze();

  expect(violations.map(({ id, help }) => `${id}: ${help}`)).toEqual([]);
});

test('"Try again" is 36px high with a mouse', async ({ page }) => {
  await page.goto("/_fail");

  await expect(page.getByRole("button")).toHaveCSS("height", "36px");
});

test.describe("on touch", () => {
  test.use({ hasTouch: true, isMobile: true });

  test('"Try again" is 44px high', async ({ page }) => {
    await page.goto("/_fail");

    await expect(page.getByRole("button")).toHaveCSS("height", "44px");
  });
});
