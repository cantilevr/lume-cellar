import AxeBuilder from "@axe-core/playwright";
import { expect, test } from "@playwright/test";

test("a seller's catalogue shows their wines, with no axe violations", async ({ page }) => {
  const response = await page.goto("/casa-ferreira");

  expect(response?.status()).toBe(200);
  await expect(page).toHaveTitle("Casa Ferreira · Vinhos");
  await expect(page.getByRole("heading", { level: 1, name: "Casa Ferreira" })).toBeVisible();
  await expect(page.getByRole("link", { name: "Contactar por WhatsApp" })).toBeVisible();
  await expect(page.getByRole("main").getByRole("listitem")).toHaveCount(3);

  const { violations } = await new AxeBuilder({ page }).analyze();

  expect(violations.map(({ id, help }) => `${id}: ${help}`)).toEqual([]);
});
