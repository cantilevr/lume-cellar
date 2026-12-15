import { expect, test } from "@playwright/test";

const staticHeaders = {
  "referrer-policy": "strict-origin-when-cross-origin",
  "x-content-type-options": "nosniff",
  "permissions-policy": "camera=(), microphone=(), geolocation=(), payment=()",
};

for (const path of ["/", "/quinta-x", "/_health"]) {
  test(`${path} carries the security headers`, async ({ request }) => {
    const headers = (await request.get(path)).headers();

    expect(headers).toMatchObject(staticHeaders);
    expect(headers["content-security-policy"]).toMatch(
      /^default-src 'self'; script-src 'self' 'nonce-[\w+/=]+' 'strict-dynamic'; /,
    );
  });
}

test("the nonce is new on each request, and on the page's scripts", async ({ page }) => {
  const first = await page.goto("/");
  const second = await page.goto("/");
  const nonceOf = async (response: typeof first) =>
    /'nonce-([\w+/=]+)'/.exec(
      (await response?.allHeaders())?.["content-security-policy"] ?? "",
    )?.[1];

  const nonce = await nonceOf(second);
  expect(nonce).toBeDefined();
  expect(nonce).not.toBe(await nonceOf(first));
  const scripts = page.locator("script");
  expect(await scripts.count()).toBeGreaterThan(0);
  for (const script of await scripts.all()) {
    expect(await script.evaluate((element) => (element as HTMLScriptElement).nonce)).toBe(nonce);
  }
});

test("the policy blocks nothing the page needs", async ({ page }) => {
  const violations: string[] = [];
  page.on("console", (message) => {
    if (message.text().includes("Content Security Policy")) violations.push(message.text());
  });

  await page.goto("/");
  await page.waitForLoadState("networkidle");

  expect(violations).toEqual([]);
});
