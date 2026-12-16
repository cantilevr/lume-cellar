import { execFile } from "node:child_process";
import { randomUUID } from "node:crypto";
import { promisify } from "node:util";
import type {
  AccountResponse,
  AddWineRequest,
  ChangeAccountDetailsRequest,
  ChangeLanguagesRequest,
  ClaimAddressRequest,
  SignInRequest,
  VersionRequest,
  WineResponse,
} from "@cantilevr/lume-api-client";
import { type APIRequestContext, expect, request, test as base } from "@playwright/test";
import { signInTokenFor } from "./mailpit";
import { adminKey, apiUrl } from "./services";

const run = promisify(execFile);

/**
 * A seller with Cellar on, an address of their own and WhatsApp, the catalogue's main state, and
 * what their owner does in Console.
 */
export type Seller = {
  name: string;
  address: string;
  addWine(wine?: Partial<AddWineRequest>): Promise<WineResponse>;
  publishWine(wine: WineResponse): Promise<WineResponse>;
  unpublishWine(wine: WineResponse): Promise<WineResponse>;
  /** Sets the seller's languages, the main one first, as Settings does. */
  changeLanguages(languages: ChangeLanguagesRequest["languages"]): Promise<void>;
};

/** Each test that asks for `seller` gets one of its own, seeded through the API. */
export const test = base.extend<{ seller: Seller }>({
  // Playwright reads a fixture's dependencies from its first parameter, which must be a pattern.
  // eslint-disable-next-line no-empty-pattern
  seller: async ({}, use) => {
    const name = "Casa Ferreira";
    const email = `owner-${randomUUID()}@lume.test`;
    const accountId = await inviteOwner(email, name);
    const api = await signIn(email);
    const address = `e2e-${randomUUID().slice(0, 8)}`;
    const { version } = await send<AccountResponse>(
      api,
      "put",
      `/accounts/${accountId}/address`,
      200,
      {
        address,
      } satisfies ClaimAddressRequest,
    );
    let account = await send<AccountResponse>(api, "patch", `/accounts/${accountId}`, 200, {
      version,
      whatsapp: "+351912345678",
    } satisfies ChangeAccountDetailsRequest);

    await use({
      name,
      address,
      addWine: (wine) =>
        send<WineResponse>(api, "post", `/accounts/${accountId}/cellar/wines`, 201, aWine(wine)),
      publishWine: ({ id, version }) =>
        send<WineResponse>(api, "put", `/accounts/${accountId}/cellar/wines/${id}/published`, 200, {
          version,
        } satisfies VersionRequest),
      unpublishWine: ({ id, version }) =>
        send<WineResponse>(
          api,
          "delete",
          `/accounts/${accountId}/cellar/wines/${id}/published?version=${version}`,
          200,
        ),
      changeLanguages: async (languages) => {
        account = await send<AccountResponse>(api, "put", `/accounts/${accountId}/languages`, 200, {
          version: account.version,
          languages,
        } satisfies ChangeLanguagesRequest);
      },
    });

    await api.dispose();
  },
});

/** A wine complete enough to publish; a test names only what it checks. */
function aWine(wine: Partial<AddWineRequest> = {}): AddWineRequest {
  return {
    producer: "Niepoort",
    name: { pt: "Redoma" },
    region: "Douro",
    vintage: 2021,
    alcohol: 135,
    grapes: [],
    offers: [{ price: { cents: 1850, currency: "EUR" }, units: 1, volumeMl: 750 }],
    ...wine,
  };
}

/** Invites the owner with lume-cli, as lume's staff do, and answers their new account's id. */
async function inviteOwner(email: string, accountName: string): Promise<string> {
  const { stdout } = await run(
    "pnpm",
    [
      "exec",
      "lume",
      "invite",
      "--json",
      "--email",
      email,
      "--owner-name",
      "Ana Ferreira",
      "--account-name",
      accountName,
      "--products",
      "cellar",
    ],
    { env: { ...process.env, LUME_API_URL: apiUrl, LUME_API_KEY: adminKey } },
  );
  return (JSON.parse(stdout) as { account: string }).account;
}

/** Signs the owner in with the link the invitation emailed, and calls the API as them. */
async function signIn(email: string): Promise<APIRequestContext> {
  const token = await signInTokenFor(email);
  const anonymous = await request.newContext({ baseURL: apiUrl });
  let session: string | undefined;
  try {
    const response = await anonymous.post("/identity/sessions", {
      data: { token } satisfies SignInRequest,
    });
    expect(response.status()).toBe(204);
    session = /lume_session=([^;]+)/.exec(response.headers()["set-cookie"] ?? "")?.[1];
  } finally {
    await anonymous.dispose();
  }
  if (!session) throw new Error("signing in set no lume_session cookie");
  return request.newContext({
    baseURL: apiUrl,
    extraHTTPHeaders: { Authorization: `Bearer ${session}` },
  });
}

async function send<T>(
  api: APIRequestContext,
  method: "post" | "put" | "patch" | "delete",
  path: string,
  status: number,
  data?: unknown,
): Promise<T> {
  const response = await api[method](path, {
    headers: { "Idempotency-Key": randomUUID() },
    data,
  });
  expect(response.status(), `${method.toUpperCase()} ${path}: ${await response.text()}`).toBe(
    status,
  );
  return (await response.json()) as T;
}
