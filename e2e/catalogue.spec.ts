import AxeBuilder from "@axe-core/playwright";
import { expect } from "@playwright/test";
import { test } from "./support/seed";

test("a seller's catalogue shows their published wines, and not their drafts", async ({
  page,
  seller,
}) => {
  await seller.publishWine(
    await seller.addWine({ producer: "Niepoort", name: { pt: "Redoma" }, vintage: 2021 }),
  );
  await seller.addWine({ producer: "Quinta do Crasto", name: { pt: "Reserva" }, vintage: 2019 });

  const response = await page.goto(`/${seller.address}`);

  expect(response?.status()).toBe(200);
  await expect(page.getByRole("heading", { level: 1, name: seller.name })).toBeVisible();
  const wines = page.getByRole("main").getByRole("listitem");
  await expect(wines).toHaveCount(1);
  await expect(wines).toContainText("Niepoort");
  await expect(wines).toContainText("Redoma 2021");
  await expect(page.getByText("Quinta do Crasto")).toHaveCount(0);
});

test("a seller's catalogue has no axe violations", async ({ page, seller }) => {
  await seller.publishWine(await seller.addWine());
  await page.goto(`/${seller.address}`);
  await expect(page).toHaveTitle(`${seller.name} · Vinhos`);
  await expect(page.getByRole("link", { name: "Contactar por WhatsApp" })).toBeVisible();

  const { violations } = await new AxeBuilder({ page }).analyze();

  expect(violations.map(({ id, help }) => `${id}: ${help}`)).toEqual([]);
});
