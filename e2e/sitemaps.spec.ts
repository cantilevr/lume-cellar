import { expect } from "@playwright/test";
import { test } from "./support/seed";

test("a seller's sitemap lists the catalogue and the published wines alone", async ({
  request,
  seller,
  baseURL,
}) => {
  const published = await seller.publishWine(await seller.addWine({ name: { pt: "Redoma" } }));
  const unpublished = await seller.unpublishWine(
    await seller.publishWine(await seller.addWine({ name: { pt: "Batuta" } })),
  );
  const draft = await seller.addWine({ name: { pt: "Charme" } });

  const response = await request.get(`/${seller.address}/sitemap.xml`);

  expect(response.status()).toBe(200);
  const locs = [...(await response.text()).matchAll(/<loc>([^<]*)<\/loc>/g)].map(([, loc]) => loc);
  expect(locs).toEqual([
    `${baseURL}/${seller.address}`,
    `${baseURL}/${seller.address}/${published.id}`,
  ]);
  expect(locs.join()).not.toContain(unpublished.id);
  expect(locs.join()).not.toContain(draft.id);
});

test("the sitemap index keeps the sellers for an hour", async ({ request, seller }) => {
  await request.get("/sitemap.xml");
  await seller.publishWine(await seller.addWine());

  const response = await request.get("/sitemap.xml");

  expect(response.status()).toBe(200);
  expect(await response.text()).not.toContain(seller.address);
  expect(await (await request.get(`/${seller.address}/sitemap.xml`)).text()).toContain(
    seller.address,
  );
});

test("robots.txt allows everything and names the sitemap index", async ({ request, baseURL }) => {
  const body = await (await request.get("/robots.txt")).text();

  expect(body).toContain("User-Agent: *\nAllow: /");
  expect(body).toContain(`Sitemap: ${baseURL}/sitemap.xml`);
});
