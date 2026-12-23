import { http, HttpResponse } from "msw";
import { expect, it } from "vitest";
import { api, API_URL, refuse, useApi } from "../../api";
import { aPublicWine, aWinePage } from "../../builders/wine";
import { moreWines } from "@/features/catalogue";
import type { Language } from "@/platform/i18n/language";

useApi();

it("answers the wines after the cursor, as cards show them, and the next cursor", async () => {
  const asked: URLSearchParams[] = [];
  api.use(
    http.get(`${API_URL}/cellar/sellers/quinta-x/wines`, ({ request }) => {
      asked.push(new URL(request.url).searchParams);
      return HttpResponse.json(aWinePage([aPublicWine({ id: "wine-2" })], "cursor-2"));
    }),
  );

  const page = await moreWines("quinta-x", { grape: "Baga" }, "en", "cursor-1");

  expect(page).toEqual({
    wines: [
      {
        id: "wine-2",
        producer: "Quinta do Crasto",
        name: "Crasto Superior",
        vintage: 2020,
        region: "Douro",
        photoUrl: null,
      },
    ],
    next: "cursor-2",
  });
  expect(Object.fromEntries(asked[0] ?? [])).toEqual({
    limit: "24",
    grape: "Baga",
    after: "cursor-1",
  });
});

it("reads only the filters it knows, as the page does, since the browser may send anything", async () => {
  const asked: URLSearchParams[] = [];
  api.use(
    http.get(`${API_URL}/cellar/sellers/quinta-x/wines`, ({ request }) => {
      asked.push(new URL(request.url).searchParams);
      return HttpResponse.json(aWinePage([]));
    }),
  );
  const sent = { region: "Douro", limit: "200" } as { region: string };

  await moreWines("quinta-x", sent, "pt", "cursor-1");

  expect(asked[0]?.get("limit")).toBe("24");
});

it("throws for a language that's neither Portuguese nor English, calling nothing", async () => {
  await expect(moreWines("quinta-x", {}, "fr" as Language, "cursor-1")).rejects.toThrow();
});

for (const { why, status, code, errors } of [
  { why: "a seller gone", status: 404, code: "cellar.seller.not_found", errors: [] },
  {
    why: "a cursor refused",
    status: 422,
    code: "request.invalid",
    errors: [{ field: "after", code: "paging.cursor.invalid" }],
  },
  { why: "the API's failure", status: 500, code: "server.error", errors: [] },
]) {
  it(`throws for ${why}, so it's logged and the browser says it couldn't load more`, async () => {
    api.use(refuse("/cellar/sellers/quinta-x/wines", status, code, errors));

    await expect(moreWines("quinta-x", {}, "pt", "cursor-1")).rejects.toThrow();
  });
}
