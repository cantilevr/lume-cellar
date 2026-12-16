import AxeBuilder from "@axe-core/playwright";
import { expect } from "@playwright/test";
import { test } from "./support/seed";

test("a wine's page has no axe violations", async ({ page, seller }) => {
  const wine = await seller.publishWine(
    await seller.addWine({
      producer: "Quinta do Crasto",
      name: { pt: "Crasto Superior" },
      vintage: 2020,
      grapes: ["Touriga Nacional", "Touriga Franca"],
      notes: { pt: "Fruta vermelha madura, taninos firmes." },
      offers: [
        { price: { cents: 1850, currency: "EUR" }, units: 1, volumeMl: 750 },
        { price: { cents: 10500, currency: "EUR" }, units: 6, volumeMl: 750 },
      ],
    }),
  );

  await page.goto(`/${seller.address}/${wine.id}`);
  await expect(page).toHaveTitle(`Quinta do Crasto Crasto Superior 2020 · ${seller.name}`);
  await expect(page.getByRole("link", { name: "Perguntar por WhatsApp" })).toBeVisible();

  const { violations } = await new AxeBuilder({ page }).analyze();

  expect(violations.map(({ id, help }) => `${id}: ${help}`)).toEqual([]);
});

test("a wine opens from the catalogue, and answers 404 once it's unpublished", async ({
  page,
  seller,
}) => {
  const wine = await seller.publishWine(
    await seller.addWine({ producer: "Niepoort", name: { pt: "Redoma" }, vintage: 2021 }),
  );

  await page.goto(`/${seller.address}`);
  await page.getByRole("link", { name: /Redoma 2021/ }).click();
  await expect(page).toHaveURL(`/${seller.address}/${wine.id}`);
  await expect(page.getByRole("heading", { level: 1, name: "Redoma 2021" })).toBeVisible();

  await seller.unpublishWine(wine);
  const response = await page.reload();

  expect(response?.status()).toBe(404);
  await expect(
    page.getByRole("heading", { level: 1, name: "Este vinho já não está no catálogo." }),
  ).toBeVisible();
  await expect(page.getByRole("banner")).toContainText(seller.name);
  await expect(page).toHaveTitle("Este vinho já não está no catálogo.");
  await expect(page.locator('meta[name="robots"]')).toHaveAttribute("content", "noindex");
  await page.getByRole("link", { name: "Ver o catálogo" }).click();
  await expect(page).toHaveURL(`/${seller.address}`);
});

test(`"This wine is no longer in the catalogue" has no axe violations`, async ({
  page,
  seller,
}) => {
  const wine = await seller.unpublishWine(await seller.publishWine(await seller.addWine()));
  await page.goto(`/${seller.address}/${wine.id}`);
  await expect(page.getByRole("link", { name: "Ver o catálogo" })).toBeVisible();

  const { violations } = await new AxeBuilder({ page }).analyze();

  expect(violations.map(({ id, help }) => `${id}: ${help}`)).toEqual([]);
});
