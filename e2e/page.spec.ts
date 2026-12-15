import { expect, type Page, test } from "@playwright/test";

test.describe("in Portuguese", () => {
  test.use({ locale: "pt-PT" });

  test("a page is drawn with the tokens, in Portuguese", async ({ page }) => {
    await page.goto("/");

    await expect(page.getByRole("heading", { name: "Página não encontrada" })).toBeVisible();
    await expect(page.locator("html")).toHaveAttribute("lang", "pt-PT");
    await expectTokens(page);
  });
});

test.describe("in English", () => {
  test.use({ locale: "en-GB" });

  test("a page is drawn with the tokens, in English", async ({ page }) => {
    await page.goto("/");

    await expect(page.getByRole("heading", { name: "Page not found" })).toBeVisible();
    await expect(page.locator("html")).toHaveAttribute("lang", "en-GB");
    await expectTokens(page);
  });
});

test("the health path answers 200", async ({ request }) => {
  const response = await request.get("/_health");

  expect(response.status()).toBe(200);
});

async function expectTokens(page: Page) {
  const background = await page.evaluate(() =>
    getComputedStyle(document.documentElement).getPropertyValue("--background").trim(),
  );
  expect(background).not.toBe("");
}
