import { expect, type Page } from "@playwright/test";
import { test } from "./support/seed";

/** The page's `og:` tags, as chat apps read them from its HTML. */
async function openGraphOf(page: Page) {
  const tags = await page
    .locator('head meta[property^="og:"]')
    .evaluateAll((metas) =>
      metas.map((meta) => [meta.getAttribute("property"), meta.getAttribute("content")]),
    );
  return Object.fromEntries(tags);
}

test("a catalogue's link preview names the seller, in the page's language, at its canonical address", async ({
  page,
  seller,
}) => {
  await seller.changeLanguages(["pt", "en"]);

  await page.goto(`/${seller.address}?lang=en`);

  // The seeded seller has no logo, so no image.
  expect(await openGraphOf(page)).toEqual({
    "og:title": seller.name,
    "og:description": `Wines from ${seller.name}`,
    "og:url": `http://localhost:3100/${seller.address}?lang=en`,
    "og:type": "website",
  });
});

test("a wine's link preview names the wine, its region and cheapest format", async ({
  page,
  seller,
}) => {
  const wine = await seller.publishWine(
    await seller.addWine({
      producer: "Quinta do Crasto",
      name: { pt: "Crasto Superior" },
      vintage: 2020,
      region: "Douro",
      offers: [
        { price: { cents: 10500, currency: "EUR" }, units: 6, volumeMl: 750 },
        { price: { cents: 1850, currency: "EUR" }, units: 1, volumeMl: 750 },
      ],
    }),
  );

  await page.goto(`/${seller.address}/${wine.id}`);

  // The seeded wine has no photo, and its seller no logo, so no image.
  expect(await openGraphOf(page)).toEqual({
    "og:title": "Quinta do Crasto Crasto Superior 2020",
    "og:description": "Douro · Desde 18,50 €, 750 ml",
    "og:url": `http://localhost:3100/${seller.address}/${wine.id}`,
    "og:type": "website",
  });
});
