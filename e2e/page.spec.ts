import { expect, test } from "@playwright/test";

test("a page is drawn with the tokens", async ({ page }) => {
  await page.goto("/");

  const background = await page.evaluate(() =>
    getComputedStyle(document.documentElement).getPropertyValue("--background").trim(),
  );
  expect(background).not.toBe("");
});

test("the health path answers 200, with no body", async ({ request }) => {
  const response = await request.get("/health");

  expect(response.status()).toBe(200);
  expect(await response.text()).toBe("");
});

for (const path of ["/_health", "/_fail"]) {
  test(`${path} is not found`, async ({ request }) => {
    const response = await request.get(path);

    expect(response.status()).toBe(404);
  });
}
