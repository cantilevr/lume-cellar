import { type APIRequestContext, expect, test } from "@playwright/test";

type SentryEvent = {
  platform: string;
  environment: string;
  release: string;
  tags?: Record<string, string>;
  user?: unknown;
  request?: { headers?: unknown; cookies?: unknown };
};

const COLLECTOR = "http://localhost:3101/events";

async function eventFor(request: APIRequestContext, requestId: string) {
  let found: SentryEvent | undefined;
  await expect
    .poll(async () => {
      const events = (await (await request.get(COLLECTOR)).json()) as SentryEvent[];
      found = events.find((event) => event.tags?.request_id === requestId);
      return found;
    })
    .toBeDefined();

  return found as SentryEvent;
}

function rayId() {
  return crypto.randomUUID();
}

function expectNothingPersonal(event: SentryEvent) {
  expect(event.user).toBeUndefined();
  expect(event.request?.headers).toBeUndefined();
  expect(event.request?.cookies).toBeUndefined();
  expect(JSON.stringify(event)).not.toContain("a-buyers-cookie");
}

test("a failure on the server reaches Sentry with the request's id, and nothing personal", async ({
  request,
}) => {
  const serverRay = rayId();
  await request.get("/_fail", {
    headers: { "cf-ray": serverRay, cookie: "lume_lang=a-buyers-cookie" },
  });

  const event = await eventFor(request, serverRay);

  expect(event).toMatchObject({
    platform: "node",
    environment: "test",
    release: "lume-cellar@test",
  });
  expectNothingPersonal(event);
});

test("a failure in the browser reaches Sentry with the request's id, and nothing personal", async ({
  page,
  context,
  request,
}) => {
  const browserRay = rayId();
  await context.addCookies([
    { name: "lume_lang", value: "a-buyers-cookie", url: "http://localhost:3100" },
  ]);
  await page.setExtraHTTPHeaders({ "cf-ray": browserRay });
  await page.goto("/_fail?in=browser");
  await expect(page.getByRole("button")).toBeVisible();

  const event = await eventFor(request, browserRay);

  expect(event).toMatchObject({
    platform: "javascript",
    environment: "test",
    release: "lume-cellar@test",
  });
  expectNothingPersonal(event);
});

test("a failure on the server isn't sent again by the browser", async ({ page, request }) => {
  const onceRay = rayId();
  await page.setExtraHTTPHeaders({ "cf-ray": onceRay });
  await page.goto("/_fail");
  await expect(page.getByRole("button")).toBeVisible();
  const server = await eventFor(request, onceRay);
  await page.waitForLoadState("networkidle");

  const events = (await (await request.get(COLLECTOR)).json()) as SentryEvent[];

  expect(server.platform).toBe("node");
  expect(events.filter((event) => event.tags?.request_id === onceRay)).toHaveLength(1);
});

test("nothing sent to Sentry, from the server or the browser, carries or asks for an IP address", async ({
  page,
  request,
}) => {
  await page.goto("/_fail?in=browser");
  await expect(page.getByRole("button")).toBeVisible();
  await page.goto("/_fail");
  await expect(page.getByRole("button")).toBeVisible();
  await page.waitForLoadState("networkidle");

  const items = (await (await request.get("http://localhost:3101/items")).json()) as unknown[];

  expect(items.length).toBeGreaterThan(0);
  const sent = JSON.stringify(items);
  expect(sent).not.toContain("ip_address");
  expect(sent).not.toContain('"infer_ip":"auto"');
});
