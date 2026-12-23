import { unstable_doesMiddlewareMatch } from "next/experimental/testing/server";
import { NextRequest } from "next/server";
import { afterEach, beforeEach, describe, expect, it, type MockInstance, vi } from "vitest";
import { config, proxy } from "@/proxy";

let stdout: MockInstance<typeof console.log>;

beforeEach(() => {
  stdout = vi.spyOn(console, "log").mockImplementation(() => undefined);
});

afterEach(() => {
  stdout.mockRestore();
});

function lines() {
  return stdout.mock.calls.map(([line]) => JSON.parse(String(line)) as Record<string, unknown>);
}

describe("proxy's log line", () => {
  it("is one JSON line: the time, the id from CF-Ray, the method, the path and the language", () => {
    proxy(
      new NextRequest("http://localhost/quinta-x?grape=Baga", {
        headers: {
          "cf-ray": "8f1c2a-LIS",
          "accept-language": "en-GB,pt;q=0.5",
          cookie: "lume_lang=en",
          "cf-connecting-ip": "203.0.113.7",
        },
      }),
    );

    expect(lines()).toEqual([
      {
        time: expect.stringMatching(/^\d{4}-\d\d-\d\dT/),
        level: "info",
        id: "8f1c2a-LIS",
        method: "GET",
        path: "/quinta-x",
        language: "en",
      },
    ]);
  });

  it("gets a new id without CF-Ray", () => {
    proxy(new NextRequest("http://localhost/"));
    proxy(new NextRequest("http://localhost/"));

    const [first, second] = lines();
    expect(first?.id).toEqual(expect.any(String));
    expect(first?.id).not.toBe(second?.id);
  });

  it("is written for no static file or image, which never reach the proxy", () => {
    for (const url of ["/_next/static/chunks/main.js", "/_next/image?url=%2Fa.webp&w=480&q=75"]) {
      expect(unstable_doesMiddlewareMatch({ config, url })).toBe(false);
    }
    expect(unstable_doesMiddlewareMatch({ config, url: "/quinta-x" })).toBe(true);
  });

  it("is written for no health check", () => {
    proxy(new NextRequest("http://localhost/_health"));

    expect(stdout).not.toHaveBeenCalled();
  });
});

describe("proxy's request id", () => {
  it("is passed to the page as x-request-id, over one the request carried", () => {
    const response = proxy(
      new NextRequest("http://localhost/", {
        headers: { "cf-ray": "8f1c2a-LIS", "x-request-id": "forged" },
      }),
    );

    expect(response.headers.get("x-middleware-request-x-request-id")).toBe("8f1c2a-LIS");
  });
});

describe("proxy's address", () => {
  it("passes the path's first segment to the page as x-lume-address", () => {
    const response = proxy(new NextRequest("http://localhost/quinta-x/0190a4c2?lang=en"));

    expect(response.headers.get("x-middleware-request-x-lume-address")).toBe("quinta-x");
  });

  it("passes none for /, over one the request carried", () => {
    const response = proxy(
      new NextRequest("http://localhost/", { headers: { "x-lume-address": "forged" } }),
    );

    expect(response.headers.get("x-middleware-request-x-lume-address")).toBeNull();
  });
});

describe("proxy's address, for paths that can't be a seller's", () => {
  for (const path of ["/_fail", "/favicon.ico", "/..%2Fadmin"]) {
    it(`passes none for ${path}`, () => {
      const response = proxy(new NextRequest(`http://localhost${path}`));

      expect(response.headers.get("x-middleware-request-x-lume-address")).toBeNull();
    });
  }
});

describe("proxy's address in another case", () => {
  it("redirects 308 to its lowercase form, keeping the rest of the path and the query", () => {
    const response = proxy(
      new NextRequest("http://localhost/Quinta-X/0190A4C2?grape=Baga&lang=en"),
    );

    expect(response.status).toBe(308);
    expect(response.headers.get("location")).toBe(
      "http://localhost/quinta-x/0190A4C2?grape=Baga&lang=en",
    );
  });

  it("is still logged", () => {
    proxy(new NextRequest("http://localhost/QUINTA-X"));

    expect(lines()).toEqual([expect.objectContaining({ path: "/QUINTA-X" })]);
  });

  for (const path of ["/quinta-x", "/_Fail", "/Favicon.ico"]) {
    it(`doesn't redirect ${path}`, () => {
      const response = proxy(new NextRequest(`http://localhost${path}`));

      expect(response.headers.get("location")).toBeNull();
    });
  }
});

describe("proxy's address, percent-encoded", () => {
  it("redirects 308 to its decoded form, keeping the rest of the path and the query", () => {
    const response = proxy(new NextRequest("http://localhost/casa%2Dferreira/x?lang=en"));

    expect(response.status).toBe(308);
    expect(response.headers.get("location")).toBe("http://localhost/casa-ferreira/x?lang=en");
  });

  for (const [path, location] of [
    ["/Casa%2DFerreira", "/casa-ferreira"],
    ["/%20Quinta-X%20/x", "/quinta-x/x"],
  ]) {
    it(`reaches its normal form in one redirect: ${path} to ${location}`, () => {
      const response = proxy(new NextRequest(`http://localhost${path}`));

      expect(response.status).toBe(308);
      expect(response.headers.get("location")).toBe(`http://localhost${location}`);
    });
  }

  for (const path of ["/%5Ffail", "/%E2%84%AAasa-x"]) {
    it(`doesn't redirect ${path}, which decoded isn't shaped as an address`, () => {
      const response = proxy(new NextRequest(`http://localhost${path}`));

      expect(response.headers.get("location")).toBeNull();
      expect(response.headers.get("x-middleware-request-x-lume-address")).toBeNull();
    });
  }

  it("rewrites a first segment whose encoding isn't valid to /, which has no page", () => {
    const response = proxy(
      new NextRequest("http://localhost/%E0/x", {
        headers: { "accept-language": "en-GB", "x-lume-address": "forged" },
      }),
    );

    expect(response.headers.get("location")).toBeNull();
    expect(response.headers.get("x-middleware-rewrite")).toBe("http://localhost/");
    expect(response.headers.get("x-middleware-request-x-lume-address")).toBeNull();
    expect(response.headers.get("x-middleware-request-x-lume-language")).toBe("en");
    expect(response.headers.get("content-security-policy")).toContain("'nonce-");
  });
});

describe("proxy's language", () => {
  it("passes the language asked to the page as x-lume-language: ?lang= over the cookie", () => {
    const response = proxy(
      new NextRequest("http://localhost/quinta-x?lang=en", {
        headers: { cookie: "lume_lang=pt", "accept-language": "pt-PT" },
      }),
    );

    expect(response.headers.get("x-middleware-request-x-lume-language")).toBe("en");
  });

  it("passes the cookie's without ?lang=, over Accept-Language, and logs it", () => {
    const response = proxy(
      new NextRequest("http://localhost/quinta-x", {
        headers: { cookie: "lume_lang=en", "accept-language": "pt-PT" },
      }),
    );

    expect(response.headers.get("x-middleware-request-x-lume-language")).toBe("en");
    expect(lines()).toEqual([expect.objectContaining({ language: "en" })]);
  });

  it("passes Accept-Language's otherwise, over one the request carried", () => {
    const response = proxy(
      new NextRequest("http://localhost/", {
        headers: { "accept-language": "en-GB", "x-lume-language": "pt" },
      }),
    );

    expect(response.headers.get("x-middleware-request-x-lume-language")).toBe("en");
  });

  it("passes the path and its query to the page as x-lume-url, over one the request carried", () => {
    const response = proxy(
      new NextRequest("http://localhost/quinta-x/0190a4c2?grape=Baga&lang=en", {
        headers: { "x-lume-url": "/forged" },
      }),
    );

    expect(response.headers.get("x-middleware-request-x-lume-url")).toBe(
      "/quinta-x/0190a4c2?grape=Baga&lang=en",
    );
  });
});

describe("proxy's language switch, choose=1", () => {
  it("keeps ?lang= in lume_lang for 180 days, and redirects 307 to the address without choose", () => {
    const response = proxy(
      new NextRequest("http://localhost/quinta-x/0190a4c2?grape=Baga&lang=en&choose=1", {
        headers: { cookie: "lume_lang=pt" },
      }),
    );

    expect(response.status).toBe(307);
    expect(response.headers.get("location")).toBe(
      "http://localhost/quinta-x/0190a4c2?grape=Baga&lang=en",
    );

    const cookie = response.headers.get("set-cookie") ?? "";
    expect(cookie).toMatch(/^lume_lang=en; /);
    for (const attribute of ["Path=/", "Max-Age=15552000", "HttpOnly", "Secure", "SameSite=lax"]) {
      expect(cookie).toContain(attribute);
    }
  });

  it("is still logged, in the language chosen", () => {
    proxy(new NextRequest("http://localhost/quinta-x?lang=en&choose=1"));

    expect(lines()).toEqual([expect.objectContaining({ path: "/quinta-x", language: "en" })]);
  });

  for (const [path, location] of [
    ["/quinta-x?choose=1", "/quinta-x"],
    ["/quinta-x?lang=fr&choose=1", "/quinta-x?lang=fr"],
  ]) {
    it(`sets no cookie for ${path}, which names no language, but still drops choose`, () => {
      const response = proxy(new NextRequest(`http://localhost${path}`));

      expect(response.status).toBe(307);
      expect(response.headers.get("location")).toBe(`http://localhost${location}`);
      expect(response.headers.get("set-cookie")).toBeNull();
    });
  }

  it("lets a choose that isn't 1 through", () => {
    const response = proxy(new NextRequest("http://localhost/quinta-x?lang=en&choose=0"));

    expect(response.headers.get("location")).toBeNull();
    expect(response.headers.get("set-cookie")).toBeNull();
  });
});
