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

test("the nonce is new on each request, and on every script the server writes", async ({
  request,
}) => {
  const first = await request.get("/");
  const second = await request.get("/");
  const nonceOf = (response: typeof first) =>
    /'nonce-([\w+/=]+)'/.exec(response.headers()["content-security-policy"] ?? "")?.[1];

  const nonce = nonceOf(second);
  expect(nonce).toBeDefined();
  expect(nonce).not.toBe(nonceOf(first));

  // Scripts the page loads later, as Sentry's, are trusted through 'strict-dynamic', with no nonce.
  const scripts = (await second.text()).match(/<script\b[^>]*>/g) ?? [];
  expect(scripts.length).toBeGreaterThan(0);
  for (const script of scripts) expect(script).toContain(`nonce="${nonce}"`);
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
