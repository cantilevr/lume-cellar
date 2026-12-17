import { http, HttpResponse } from "msw";
import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";
import { answer, api, apiUrl, refuse, useApi } from "../api";
import { aSeller } from "../builders/seller";
import { aPublicWine, aWinePage } from "../builders/wine";
import { GET as sellerSitemap } from "@/app/[address]/sitemap.xml/route";
import robots from "@/app/robots";
import { GET as sitemapIndex } from "@/app/sitemap.xml/route";

vi.mock("next/server", async (original) => ({
  ...(await original<typeof import("next/server")>()),
  connection: async () => {},
}));

useApi();

const site = "https://cellar.lume.test";

beforeEach(() => vi.stubEnv("SITE_URL", site));
afterEach(() => vi.unstubAllEnvs());

async function openSellerSitemap(address: string) {
  return sellerSitemap(new Request(`${site}/${address}/sitemap.xml`), {
    params: Promise.resolve({ address }),
  });
}

/** Answers pages in turn, by the cursor each call asks after, and keeps each call's query. */
function answerPages<T>(path: string, pages: Record<string, { items: T[]; next: string | null }>) {
  const calls: URLSearchParams[] = [];
  api.use(
    http.get(`${apiUrl}${path}`, ({ request }) => {
      const query = new URL(request.url).searchParams;
      calls.push(query);
      return HttpResponse.json({ ...pages[query.get("after") ?? ""], total: null });
    }),
  );
  return calls;
}

const wineId = (n: number) => `0190a4c2-0000-7000-8000-${String(n).padStart(12, "0")}`;

describe("a seller's sitemap", () => {
  it("lists the catalogue and every published wine, across the API's pages", async () => {
    api.use(answer("/cellar/sellers/casa-ferreira", aSeller()));
    const calls = answerPages("/cellar/sellers/casa-ferreira/wines", {
      "": aWinePage([aPublicWine({ id: wineId(1) })], "c1"),
      c1: aWinePage([aPublicWine({ id: wineId(2) })]),
    });

    const response = await openSellerSitemap("casa-ferreira");

    expect(response.status).toBe(200);
    expect(response.headers.get("content-type")).toBe("application/xml; charset=utf-8");
    expect(calls.map((query) => query.get("limit"))).toEqual(["200", "200"]);
    expect(await response.text()).toBe(
      '<?xml version="1.0" encoding="UTF-8"?>\n' +
        '<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9" xmlns:xhtml="http://www.w3.org/1999/xhtml">' +
        `<url><loc>${site}/casa-ferreira</loc></url>` +
        `<url><loc>${site}/casa-ferreira/${wineId(1)}</loc></url>` +
        `<url><loc>${site}/casa-ferreira/${wineId(2)}</loc></url>` +
        "</urlset>\n",
    );
  });

  it("names, for a seller with two languages, the main one's address and each alternate", async () => {
    api.use(
      answer("/cellar/sellers/quinta-x", aSeller({ languages: ["en", "pt"] })),
      answer("/cellar/sellers/quinta-x/wines", aWinePage([aPublicWine({ id: wineId(1) })])),
    );

    const body = await (await openSellerSitemap("quinta-x")).text();

    const alternates = (path: string) =>
      `<xhtml:link rel="alternate" hreflang="pt" href="${site}${path}?lang=pt"/>` +
      `<xhtml:link rel="alternate" hreflang="en" href="${site}${path}?lang=en"/>` +
      `<xhtml:link rel="alternate" hreflang="x-default" href="${site}${path}"/>`;
    expect(body).toContain(
      `<url><loc>${site}/quinta-x?lang=en</loc>${alternates("/quinta-x")}</url>` +
        `<url><loc>${site}/quinta-x/${wineId(1)}?lang=en</loc>${alternates(`/quinta-x/${wineId(1)}`)}</url>`,
    );
  });

  it("stops at 50,000 addresses, the catalogue and 49,999 wines", async () => {
    api.use(answer("/cellar/sellers/casa-ferreira", aSeller()));
    const page = (from: number) =>
      aWinePage(
        Array.from({ length: 200 }, (_, i) => aPublicWine({ id: wineId(from + i) })),
        "more",
      );
    let served = 0;
    api.use(
      http.get(`${apiUrl}/cellar/sellers/casa-ferreira/wines`, () => {
        served += 200;
        return HttpResponse.json(page(served));
      }),
    );

    const body = await (await openSellerSitemap("casa-ferreira")).text();

    expect(body.match(/<url>/g)).toHaveLength(50_000);
    expect(served).toBe(50_000);
  });

  it("answers 404 when no seller has the address", async () => {
    api.use(refuse("/cellar/sellers/quinta-x", 404, "cellar.seller.not_found"));

    expect((await openSellerSitemap("quinta-x")).status).toBe(404);
  });
});

describe("the sitemap index", () => {
  it("lists each seller's sitemap, reading on past a page with none until next is empty", async () => {
    const calls = answerPages("/cellar/sellers", {
      "": { items: ["casa-ferreira"], next: "c1" },
      c1: { items: [], next: "c2" },
      c2: { items: ["quinta-x"], next: null },
    });

    const response = await sitemapIndex();

    expect(response.headers.get("content-type")).toBe("application/xml; charset=utf-8");
    expect(calls.map((query) => query.get("limit"))).toEqual(["200", "200", "200"]);
    expect(await response.text()).toBe(
      '<?xml version="1.0" encoding="UTF-8"?>\n' +
        '<sitemapindex xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">' +
        `<sitemap><loc>${site}/casa-ferreira/sitemap.xml</loc></sitemap>` +
        `<sitemap><loc>${site}/quinta-x/sitemap.xml</loc></sitemap>` +
        "</sitemapindex>\n",
    );
  });

  it("stops at the 50,000 sitemaps an index holds", async () => {
    let served = 0;
    api.use(
      http.get(`${apiUrl}/cellar/sellers`, () => {
        const items = Array.from({ length: 200 }, (_, i) => `seller-${served + i}`);
        served += 200;
        return HttpResponse.json({ items, next: "more", total: null });
      }),
    );

    const body = await (await sitemapIndex()).text();

    expect(body.match(/<sitemap>/g)).toHaveLength(50_000);
    expect(served).toBe(50_000);
  });
});

it("robots.txt allows everything and names the sitemap index", () => {
  expect(robots()).toEqual({
    rules: { userAgent: "*", allow: "/" },
    sitemap: `${site}/sitemap.xml`,
  });
});
