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

test("a wine goes into the cart, and the header's link names it without a reload", async ({
  page,
  seller,
}) => {
  const wine = await seller.publishWine(await seller.addWine());
  await page.goto(`/${seller.address}`);
  const header = page.getByRole("banner");
  await expect(header.getByRole("link", { name: "Carrinho", exact: true })).toBeVisible();
  await page.goto(`/${seller.address}/${wine.id}`);
  // A reload would lose what's kept on the window.
  await page.evaluate(() => Object.assign(window, { loaded: true }));

  await page.getByRole("spinbutton", { name: "Quantidade" }).fill("6");
  await page.getByRole("button", { name: "Adicionar ao carrinho" }).click();
  await expect(header.getByRole("link", { name: "Carrinho, 6" })).toHaveText(/6$/);
  await page.getByRole("spinbutton", { name: "Quantidade" }).fill("3");
  await page.getByRole("button", { name: "Adicionar ao carrinho" }).click();
  await expect(header.getByRole("link", { name: "Carrinho, 9" })).toHaveText(/9$/);
  expect(await page.evaluate(() => "loaded" in window)).toBe(true);

  await header.getByRole("link", { name: "Carrinho, 9" }).click();

  await expect(page).toHaveURL(`/${seller.address}/cart`);
  await expect(page.getByRole("listitem")).toHaveText(/9 ×/);
});

test('above 99, the header says "99+", with no axe violations', async ({ page, seller }) => {
  const wine = await seller.publishWine(
    await seller.addWine({
      offers: [
        { price: { cents: 1850, currency: "EUR" }, units: 1, volumeMl: 750 },
        { price: { cents: 4200, currency: "EUR" }, units: 1, volumeMl: 1500 },
      ],
    }),
  );
  await page.goto(`/${seller.address}/${wine.id}`);
  const header = page.getByRole("banner");
  for (const [format, quantity, count] of [
    ["750 ml", "99", "99"],
    ["1,5 l", "1", "99+"],
  ] as const) {
    const offer = page.getByRole("listitem").filter({ hasText: format });
    await offer.getByRole("spinbutton", { name: "Quantidade" }).fill(quantity);
    await offer.getByRole("button", { name: "Adicionar ao carrinho" }).click();
    await expect(header.getByRole("link", { name: `Carrinho, ${count}` })).toBeVisible();
  }

  const { violations } = await new AxeBuilder({ page }).analyze();

  expect(violations.map(({ id, help }) => `${id}: ${help}`)).toEqual([]);
});

test("Send on WhatsApp opens the seller's chat with the order, and the cart stays", async ({
  context,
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
  // WhatsApp itself isn't reached: only where Send goes is checked.
  await context.route("https://wa.me/**", (route) => route.fulfill({ body: "WhatsApp" }));
  await page.goto(`/${seller.address}/${wine.id}`);
  await page.getByRole("spinbutton", { name: "Quantidade" }).fill("6");
  await page.getByRole("button", { name: "Adicionar ao carrinho" }).click();
  await expect(page.getByRole("status")).toHaveText("Adicionado");
  await page.goto(`/${seller.address}/cart`);
  const cookie = async () => (await context.cookies()).find(({ name }) => name === "lume_cart");
  const before = await cookie();

  const [whatsApp] = await Promise.all([
    context.waitForEvent("page"),
    page.getByRole("link", { name: "Enviar por WhatsApp" }).click(),
  ]);

  const sent = new URL(whatsApp.url());
  expect(`${sent.origin}${sent.pathname}`).toBe("https://wa.me/351912345678");
  expect(sent.searchParams.get("text")).toBe(
    `Olá ${seller.name}, gostaria de encomendar:\n- 6 x Quinta do Crasto Crasto Superior 2020, 750 ml`,
  );
  expect(await cookie()).toEqual(before);
  await page.reload();
  await expect(page.getByRole("listitem")).toHaveText(/6 × 18,50\s€/);
});
