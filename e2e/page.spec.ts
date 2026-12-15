import { expect, test } from "@playwright/test";

test("a page is drawn with the tokens", async ({ page }) => {
  await page.goto("/");

  const background = await page.evaluate(() =>
    getComputedStyle(document.documentElement).getPropertyValue("--background").trim(),
  );
  expect(background).not.toBe("");
});

test("the health path answers 200", async ({ request }) => {
  const response = await request.get("/_health");

  expect(response.status()).toBe(200);
});
