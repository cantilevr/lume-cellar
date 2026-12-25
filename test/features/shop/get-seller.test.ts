import { api, API_URL, useApi } from "@test/api";
import { aSeller } from "@test/builders/seller";
import { http, HttpResponse } from "msw";
import { expect, it } from "vitest";
import { getSeller } from "@/features/shop";

useApi();

it("asks for the address encoded, so it can't reach another of the API's paths", async () => {
  const asked: string[] = [];
  api.use(
    http.get(`${API_URL}/cellar/sellers/:address`, ({ request }) => {
      asked.push(new URL(request.url).pathname);
      return HttpResponse.json(aSeller());
    }),
  );

  await getSeller("../../admin?x=1");

  expect(asked).toEqual(["/cellar/sellers/..%2F..%2Fadmin%3Fx%3D1"]);
});
