import AxeBuilder from "@axe-core/playwright";
import { expect } from "@playwright/test";
import { test } from "./support/seed";

test("a wine added from its page is the cart's line, which has no axe violations", async ({
  page,
  seller,
}) => {
  const wine = await seller.publishWine(
    await seller.addWine({
      producer: "Quinta do Crasto",
      name: { pt: "Crasto Superior" },
      vintage: 2020,
      offers: [{ price: { cents: 1850, currency: "EUR" }, units: 1, volumeMl: 750 }],
    }),
  );
  await page.goto(`/${seller.address}/${wine.id}`);
  await page.getByRole("spinbutton", { name: "Quantidade" }).fill("6");
  await page.getByRole("button", { name: "Adicionar ao carrinho" }).click();
  await expect(page.getByRole("status")).toHaveText("Adicionado");

  await page.goto(`/${seller.address}/cart`);

  await expect(page).toHaveTitle(`Carrinho · ${seller.name}`);
  await expect(page.locator('meta[name="robots"]')).toHaveAttribute("content", "noindex");
  await expect(page.getByRole("heading", { level: 1, name: "O seu carrinho" })).toBeVisible();
  await expect(page.getByRole("listitem")).toHaveText(
    /Quinta do Crasto Crasto Superior 2020750 ml · 6 × 18,50\s€111,00\s€/,
  );
  await expect(page.getByText(/^Total/)).toHaveText(/Total 111,00\s€/);
  await page.getByRole("link", { name: "Quinta do Crasto Crasto Superior 2020" }).click();
  await expect(page).toHaveURL(`/${seller.address}/${wine.id}`);
  await page.goBack();

  const { violations } = await new AxeBuilder({ page }).analyze();

  expect(violations.map(({ id, help }) => `${id}: ${help}`)).toEqual([]);
});

test("an empty cart has no axe violations", async ({ page, seller }) => {
  await page.goto(`/${seller.address}/cart`);

  await expect(page.getByRole("heading", { name: "O carrinho está vazio" })).toBeVisible();
  await page.getByRole("link", { name: "Ver os vinhos" }).click();
  await expect(page).toHaveURL(`/${seller.address}`);
  await page.goBack();

  const { violations } = await new AxeBuilder({ page }).analyze();

  expect(violations.map(({ id, help }) => `${id}: ${help}`)).toEqual([]);
});
