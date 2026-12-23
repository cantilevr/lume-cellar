import AxeBuilder from "@axe-core/playwright";
import { expect } from "@playwright/test";
import { test } from "./support/seed";

const DROPPED = "Alguns vinhos já não estão disponíveis e foram retirados do carrinho.";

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

test("a line's quantity changes on the cart, and its price, the total and the header's count follow", async ({
  context,
  page,
  seller,
}) => {
  const wine = await seller.publishWine(
    await seller.addWine({
      offers: [{ price: { cents: 1850, currency: "EUR" }, units: 1, volumeMl: 750 }],
    }),
  );
  await page.goto(`/${seller.address}/${wine.id}`);
  await page.getByRole("spinbutton", { name: "Quantidade" }).fill("2");
  await page.getByRole("button", { name: "Adicionar ao carrinho" }).click();
  await expect(page.getByRole("status")).toHaveText("Adicionado");
  await page.goto(`/${seller.address}/cart`);
  // A reload would lose what's kept on the window.
  await page.evaluate(() => Object.assign(window, { loaded: true }));
  const header = page.getByRole("banner");
  const line = page.getByRole("listitem");

  await line.getByRole("button", { name: "Mais um" }).click();
  await expect(line).toHaveText(/3 × 18,50\s€55,50\s€/);
  await expect(page.getByText(/^Total/)).toHaveText(/Total 55,50\s€/);
  await expect(header.getByRole("link", { name: "Carrinho, 3", exact: true })).toBeVisible();
  const quantity = line.getByRole("spinbutton", { name: "Quantidade" });
  // Typed, it's sent on Enter or on leaving the field, not as it's typed.
  await quantity.fill("12");
  await quantity.press("Enter");
  await expect(header.getByRole("link", { name: "Carrinho, 12", exact: true })).toBeVisible();
  await quantity.fill("1");
  await quantity.blur();
  await expect(header.getByRole("link", { name: "Carrinho, 1", exact: true })).toBeVisible();
  await expect(line.getByRole("button", { name: "Menos um" })).toBeDisabled();
  expect(await page.evaluate(() => "loaded" in window)).toBe(true);

  await page.reload();
  await expect(line).toHaveText(/1 × 18,50\s€18,50\s€/);

  // As another tab emptying the cart: the change doesn't add the line again.
  await context.clearCookies({ name: "lume_cart" });
  await line.getByRole("button", { name: "Mais um" }).click();

  await expect(page.getByRole("heading", { name: "O carrinho está vazio" })).toBeVisible();
  expect((await context.cookies()).find(({ name }) => name === "lume_cart")).toBeUndefined();
});

test("Send right after typing a quantity opens nothing, then the order with it", async ({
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
  await context.route("https://wa.me/**", (route) => route.fulfill({ body: "WhatsApp" }));
  await page.goto(`/${seller.address}/${wine.id}`);
  await page.getByRole("button", { name: "Adicionar ao carrinho" }).click();
  await expect(page.getByRole("status")).toHaveText("Adicionado");
  await page.goto(`/${seller.address}/cart`);
  const opened: string[] = [];
  context.on("page", (whatsApp) => opened.push(whatsApp.url()));
  const send = page.getByRole("link", { name: "Enviar por WhatsApp" });

  // Leaving the field sends 12, and Send is disabled until the page renders again with it.
  await page.getByRole("spinbutton", { name: "Quantidade" }).fill("12");
  await send.click();
  await expect(
    page.getByRole("banner").getByRole("link", { name: "Carrinho, 12", exact: true }),
  ).toBeVisible();
  expect(opened).toEqual([]);

  const [whatsApp] = await Promise.all([context.waitForEvent("page"), send.click()]);

  expect(new URL(whatsApp.url()).searchParams.get("text")).toBe(
    `Olá ${seller.name}, gostaria de encomendar:\n- 12 x Quinta do Crasto Crasto Superior 2020, 750 ml`,
  );
});

test("Remove takes a line away, and the total and the header's count follow", async ({
  page,
  seller,
}) => {
  const bottle = { price: { cents: 1850, currency: "EUR" }, units: 1, volumeMl: 750 } as const;
  const crasto = await seller.publishWine(
    await seller.addWine({ producer: "Quinta do Crasto", offers: [bottle] }),
  );
  const vallado = await seller.publishWine(
    await seller.addWine({ producer: "Quinta do Vallado", offers: [bottle] }),
  );
  for (const [wine, quantity] of [
    [crasto, "2"],
    [vallado, "3"],
  ] as const) {
    await page.goto(`/${seller.address}/${wine.id}`);
    await page.getByRole("spinbutton", { name: "Quantidade" }).fill(quantity);
    await page.getByRole("button", { name: "Adicionar ao carrinho" }).click();
    await expect(page.getByRole("status")).toHaveText("Adicionado");
  }
  await page.goto(`/${seller.address}/cart`);
  // A reload would lose what's kept on the window.
  await page.evaluate(() => Object.assign(window, { loaded: true }));
  const header = page.getByRole("banner");
  const lines = page.getByRole("listitem");

  await lines
    .filter({ hasText: "Quinta do Crasto" })
    .getByRole("button", { name: "Remover" })
    .click();

  await expect(lines).toHaveCount(1);
  await expect(lines).toHaveText(/Quinta do Vallado/);
  await expect(page.getByText(/^Total/)).toHaveText(/Total 55,50\s€/);
  await expect(header.getByRole("link", { name: "Carrinho, 3", exact: true })).toBeVisible();
  expect(await page.evaluate(() => "loaded" in window)).toBe(true);
  await page.reload();
  await expect(lines).toHaveCount(1);
});

test('"Empty the cart" empties it without asking, and Remove of a line another tab removed does nothing', async ({
  context,
  page,
  seller,
}) => {
  const wine = await seller.publishWine(
    await seller.addWine({
      offers: [{ price: { cents: 1850, currency: "EUR" }, units: 1, volumeMl: 750 }],
    }),
  );
  await page.goto(`/${seller.address}/${wine.id}`);
  await page.getByRole("button", { name: "Adicionar ao carrinho" }).click();
  await expect(page.getByRole("status")).toHaveText("Adicionado");
  await page.goto(`/${seller.address}/cart`);
  const cookie = async () => (await context.cookies()).find(({ name }) => name === "lume_cart");

  await page.getByRole("button", { name: "Esvaziar o carrinho" }).click();

  await expect(page.getByRole("heading", { name: "O carrinho está vazio" })).toBeVisible();
  await expect(
    page.getByRole("banner").getByRole("link", { name: "Carrinho", exact: true }),
  ).toBeVisible();
  expect(await cookie()).toBeUndefined();

  // As another tab removing the line: Remove adds nothing back, and the line leaves the page.
  await page.goto(`/${seller.address}/${wine.id}`);
  await page.getByRole("button", { name: "Adicionar ao carrinho" }).click();
  await expect(page.getByRole("status")).toHaveText("Adicionado");
  await page.goto(`/${seller.address}/cart`);
  await context.clearCookies({ name: "lume_cart" });
  await page.getByRole("button", { name: "Remover" }).click();

  await expect(page.getByRole("heading", { name: "O carrinho está vazio" })).toBeVisible();
  expect(await cookie()).toBeUndefined();
});

test("a wine unpublished since it was added is said to be removed, until the next change", async ({
  page,
  seller,
}) => {
  const bottle = { price: { cents: 1850, currency: "EUR" }, units: 1, volumeMl: 750 } as const;
  const crasto = await seller.publishWine(
    await seller.addWine({ producer: "Quinta do Crasto", offers: [bottle] }),
  );
  const vallado = await seller.publishWine(
    await seller.addWine({ producer: "Quinta do Vallado", offers: [bottle] }),
  );
  for (const wine of [crasto, vallado]) {
    await page.goto(`/${seller.address}/${wine.id}`);
    await page.getByRole("button", { name: "Adicionar ao carrinho" }).click();
    await expect(page.getByRole("status")).toHaveText("Adicionado");
  }
  await seller.unpublishWine(vallado);
  await page.goto(`/${seller.address}/cart`);
  // Not by its role: Next.js's route announcer is an alert too.
  const notice = page.getByText(DROPPED);
  const lines = page.getByRole("listitem");

  await expect(notice).toBeVisible();
  await expect(lines).toHaveCount(1);
  await expect(lines).toHaveText(/Quinta do Crasto/);

  await page.getByRole("button", { name: "Mais um" }).click();

  await expect(page.getByText(/^Total/)).toHaveText(/Total 37,00\s€/);
  await expect(notice).toHaveCount(0);
  await page.reload();
  await expect(lines).toHaveCount(1);
  await expect(notice).toHaveCount(0);
});

test("a cart whose every wine was unpublished says so above the empty cart", async ({
  page,
  seller,
}) => {
  const wine = await seller.publishWine(
    await seller.addWine({
      offers: [{ price: { cents: 1850, currency: "EUR" }, units: 1, volumeMl: 750 }],
    }),
  );
  await page.goto(`/${seller.address}/${wine.id}`);
  await page.getByRole("button", { name: "Adicionar ao carrinho" }).click();
  await expect(page.getByRole("status")).toHaveText("Adicionado");
  await seller.unpublishWine(wine);

  await page.goto(`/${seller.address}/cart`);

  await expect(page.getByText(DROPPED)).toBeVisible();
  await expect(page.getByRole("heading", { name: "O carrinho está vazio" })).toBeVisible();
  await expect(page.getByText(/^Total/)).toHaveCount(0);
  await expect(page.getByRole("link", { name: "Enviar por WhatsApp" })).toHaveCount(0);
});
