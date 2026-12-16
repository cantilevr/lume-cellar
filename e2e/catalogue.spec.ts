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

test("a filter applies as soon as it changes, and Clear filters takes it off", async ({
  page,
  seller,
}) => {
  await seller.publishWine(await seller.addWine({ producer: "Niepoort", name: { pt: "Redoma" } }));
  await seller.publishWine(
    await seller.addWine({ producer: "Quinta do Crasto", name: { pt: "Reserva" } }),
  );
  await page.goto(`/${seller.address}`);
  const wines = page.getByRole("main").getByRole("listitem");
  await expect(wines).toHaveCount(2);
  await expect(page.getByRole("button", { name: "Aplicar" })).toHaveCount(0);

  const producer = page.getByRole("combobox", { name: "Produtor" });
  await producer.focus();
  await producer.selectOption("Quinta do Crasto");

  await expect(page).toHaveURL(/[?&]producer=Quinta\+do\+Crasto(&|$)/);
  await expect(producer).toBeFocused();
  await expect(wines).toHaveCount(1);
  await expect(wines).toContainText("Reserva");

  await page.getByRole("link", { name: "Limpar filtros" }).click();

  await expect(page).toHaveURL(`/${seller.address}`);
  await expect(wines).toHaveCount(2);
  await expect(page.getByRole("combobox", { name: "Produtor" })).toHaveValue("");
});

test("filters that match nothing say so, with Clear filters", async ({ page, seller }) => {
  await seller.publishWine(await seller.addWine({ producer: "Niepoort", region: "Douro" }));

  await page.goto(`/${seller.address}?producer=Niepoort&region=D%C3%A3o`);

  await expect(
    page.getByRole("heading", { name: "Nenhum vinho corresponde a estes filtros." }),
  ).toBeVisible();
  await page.getByRole("main").getByRole("link", { name: "Limpar filtros" }).last().click();
  await expect(page.getByRole("main").getByRole("listitem")).toHaveCount(1);
});

test.describe("without JavaScript", () => {
  test.use({ javaScriptEnabled: false });

  test("a filter applies with Apply", async ({ page, seller }) => {
    await seller.publishWine(await seller.addWine({ producer: "Niepoort", region: "Douro" }));
    await seller.publishWine(await seller.addWine({ producer: "Quinta do Crasto", region: "Dão" }));
    await page.goto(`/${seller.address}`);

    await page.getByRole("combobox", { name: "Região" }).selectOption("Dão");
    await page.getByRole("button", { name: "Aplicar" }).click();

    await expect(page).toHaveURL(/[?&]region=D%C3%A3o(&|$)/);
    const wines = page.getByRole("main").getByRole("listitem");
    await expect(wines).toHaveCount(1);
    await expect(wines).toContainText("Quinta do Crasto");
    await expect(page.getByRole("combobox", { name: "Região" })).toHaveValue("Dão");
  });
});
