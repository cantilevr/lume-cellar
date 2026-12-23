import { http, HttpResponse } from "msw";
import { expect, it } from "vitest";
import { api, API_URL, useApi } from "../../api";
import { aWinePage } from "../../builders/wine";
import { listWines } from "@/features/catalogue";

useApi();

it("asks for the address encoded, so it can't reach another of the API's paths", async () => {
  const asked: string[] = [];
  api.use(
    http.get(`${API_URL}/cellar/sellers/:address/wines`, ({ request }) => {
      asked.push(new URL(request.url).pathname);
      return HttpResponse.json(aWinePage([]));
    }),
  );

  await listWines("../../admin?x=1", "pt", {});

  expect(asked).toEqual(["/cellar/sellers/..%2F..%2Fadmin%3Fx%3D1/wines"]);
});
