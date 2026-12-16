import { expect } from "@playwright/test";
import { test } from "./support/seed";

test.describe("a seller with Portuguese and English", () => {
  test.use({ locale: "en-GB" });

  test("shows the language the browser asks for, and its wines in it", async ({ page, seller }) => {
    await seller.changeLanguages(["pt", "en"]);
    await seller.publishWine(await seller.addWine({ name: { pt: "Tinto", en: "Red" } }));

    await page.goto(`/${seller.address}`);

    await expect(page.locator("html")).toHaveAttribute("lang", "en-GB");
    await expect(page).toHaveTitle(`${seller.name} · Wines`);
    await expect(page.getByRole("main").getByRole("listitem")).toContainText("Red 2021");
  });

  test("shows ?lang='s over the cookie's, and the cookie's over the browser's", async ({
    page,
    context,
    seller,
  }) => {
    await seller.changeLanguages(["pt", "en"]);
    await context.addCookies([{ name: "lume_lang", value: "pt", url: "http://localhost:3100" }]);

    await page.goto(`/${seller.address}`);
    await expect(page.locator("html")).toHaveAttribute("lang", "pt-PT");

    await page.goto(`/${seller.address}?lang=en`);
    await expect(page.locator("html")).toHaveAttribute("lang", "en-GB");
  });
});

test.describe("the canonical address", () => {
  test("is a two-language seller's ?lang= address, absolute, with both as alternates", async ({
    page,
    seller,
  }) => {
    await seller.changeLanguages(["pt", "en"]);
    const plain = `http://localhost:3100/${seller.address}`;

    await page.goto(`/${seller.address}?lang=en&grape=Baga`);

    const head = page.locator("head");
    await expect(head.locator('link[rel="canonical"]')).toHaveAttribute("href", `${plain}?lang=en`);
    for (const [hreflang, href] of [
      ["pt", `${plain}?lang=pt`],
      ["en", `${plain}?lang=en`],
      ["x-default", plain],
    ])
      await expect(head.locator(`link[rel="alternate"][hreflang="${hreflang}"]`)).toHaveAttribute(
        "href",
        href,
      );
  });

  test("is a one-language seller's plain address, with no alternates", async ({ page, seller }) => {
    await page.goto(`/${seller.address}`);

    const head = page.locator("head");
    await expect(head.locator('link[rel="canonical"]')).toHaveAttribute(
      "href",
      `http://localhost:3100/${seller.address}`,
    );
    await expect(head.locator('link[rel="alternate"][hreflang]')).toHaveCount(0);
  });
});

test.describe("the language switch", () => {
  test.use({ locale: "pt-PT" });

  test("switches a seller with two languages to English, and keeps it", async ({
    page,
    context,
    seller,
  }) => {
    await seller.changeLanguages(["pt", "en"]);
    const wine = await seller.addWine({ name: { pt: "Tinto", en: "Red" } });
    await seller.publishWine(wine);
    await page.goto(`/${seller.address}`);

    await page
      .getByRole("navigation", { name: "Idioma" })
      .getByRole("link", { name: "EN" })
      .click();

    await expect(page).toHaveURL(`/${seller.address}?lang=en`);
    await expect(page.locator("html")).toHaveAttribute("lang", "en-GB");
    await expect(
      page.getByRole("navigation", { name: "Language" }).getByRole("link", { name: "EN" }),
    ).toHaveAttribute("aria-current", "true");
    const [cookie] = (await context.cookies()).filter(({ name }) => name === "lume_lang");
    expect(cookie).toMatchObject({ value: "en", httpOnly: true, secure: true, sameSite: "Lax" });
    const days = ((cookie?.expires ?? 0) - Date.now() / 1000) / 86_400;
    expect(days).toBeGreaterThan(179);
    expect(days).toBeLessThanOrEqual(180);

    await page.getByRole("link", { name: /Red/ }).click();
    await expect(page).toHaveURL(`/${seller.address}/${wine.id}?lang=en`);
    await expect(page.getByRole("link", { name: "All wines" })).toBeVisible();
    await expect(page.getByRole("link", { name: "PT" })).toHaveAttribute(
      "href",
      `/${seller.address}/${wine.id}?lang=pt&choose=1`,
    );

    await page.goto(`/${seller.address}`);
    await expect(page.locator("html")).toHaveAttribute("lang", "en-GB");
  });

  test("isn't there for a seller with one language", async ({ page, seller }) => {
    await page.goto(`/${seller.address}`);

    await expect(page.getByRole("banner")).toContainText(seller.name);
    await expect(page.getByRole("navigation", { name: "Idioma" })).toHaveCount(0);
  });
});

test.describe("a seller with Portuguese alone", () => {
  test.use({ locale: "en-GB" });

  test("shows Portuguese, whatever the browser asks for", async ({ page, seller }) => {
    await page.goto(`/${seller.address}`);

    await expect(page.locator("html")).toHaveAttribute("lang", "pt-PT");
    await expect(page).toHaveTitle(`${seller.name} · Vinhos`);
  });

  test("redirects ?lang=en 307 to the address without it", async ({ request, seller }) => {
    const response = await request.get(`/${seller.address}?lang=en&grape=Baga`, {
      maxRedirects: 0,
    });

    expect(response.status()).toBe(307);
    expect(response.headers()["location"]).toBe(`/${seller.address}?grape=Baga`);
  });
});

test.describe("pages without a seller", () => {
  test.use({ locale: "pt-PT" });

  test('are in the language ?lang= asks for: "Page not found"', async ({ page }) => {
    await page.goto("/?lang=en");

    await expect(page.getByRole("heading", { name: "Page not found" })).toBeVisible();
    await expect(page.locator("html")).toHaveAttribute("lang", "en-GB");
  });

  test('are in the language ?lang= asks for: "Something went wrong"', async ({ page }) => {
    await page.goto("/_fail?lang=en");

    await expect(page.getByRole("heading", { name: "Something went wrong" })).toBeVisible();
    await expect(page.locator("html")).toHaveAttribute("lang", "en-GB");
  });

  test(`are in the cookie's language: "This catalogue doesn't exist"`, async ({
    page,
    context,
  }) => {
    await context.addCookies([{ name: "lume_lang", value: "en", url: "http://localhost:3100" }]);

    await page.goto("/quinta-x");

    await expect(page.getByRole("heading", { name: "This catalogue doesn't exist" })).toBeVisible();
    await expect(page.locator("html")).toHaveAttribute("lang", "en-GB");
  });
});
