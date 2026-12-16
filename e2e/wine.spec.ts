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
