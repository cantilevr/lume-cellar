import * as Sentry from "@sentry/nextjs";
import { http, HttpResponse } from "msw";
import sharp from "sharp";
import { afterEach, beforeEach, describe, expect, it, type MockInstance, vi } from "vitest";
import { answer, api, refuse, useApi } from "../api";
import { aSeller } from "../builders/seller";
import { aPublicWine } from "../builders/wine";
import { request } from "./request";
import WinePreview from "@/app/[address]/(shop)/[wineId]/opengraph-image";
import CataloguePreview from "@/app/[address]/(shop)/opengraph-image";

vi.mock("next/headers", async () => (await import("./request")).nextHeaders);
vi.mock("@sentry/nextjs", { spy: true });

useApi();

let stdout: MockInstance<typeof console.log>;

beforeEach(() => {
  request.headers = new Headers({ "x-request-id": "8f1c2a-LIS" });
  stdout = vi.spyOn(console, "log").mockImplementation(() => undefined);
});

afterEach(() => {
  stdout.mockRestore();
  vi.mocked(Sentry.captureException).mockClear();
});

/** The log lines written. */
function logLines() {
  return stdout.mock.calls.map(([line]) => JSON.parse(String(line)) as unknown);
}

const wineId = "0190a4c2-0000-7000-8000-000000000001";
const winePath = `/cellar/sellers/casa-ferreira/wines/${wineId}`;
const photoUrl = "https://files.lumeserve.com/accounts/1/wines/a/photo";
const logoUrl = "https://files.lumeserve.com/accounts/1/logo";

const red = { r: 200, g: 0, b: 0 };
const blue = { r: 0, g: 0, b: 200 };
const muted = { r: 0xf5, g: 0xf5, b: 0xf5 };

/** An image of one colour, in the format given, as `files.lumeserve.com` would serve it. */
async function anImage(
  format: "jpeg" | "png" | "webp",
  background: typeof red,
  width = 800,
  height = 1200,
) {
  const image = sharp({ create: { width, height, channels: 3, background } });
  return new Uint8Array(await image.toFormat(format).toBuffer());
}

function serve(url: string, body: Uint8Array | null, status = 200) {
  return http.get(url, () => new HttpResponse(body, { status }));
}

/** The response's image: its format, size, and the colour at a point, as `{ r, g, b }`. */
async function read(response: Response) {
  const image = sharp(new Uint8Array(await response.arrayBuffer()));
  const { format, width, height } = await image.metadata();
  const { data, info } = await image.removeAlpha().raw().toBuffer({ resolveWithObject: true });
  const at = (x: number, y: number) => {
    const i = (y * info.width + x) * 3;
    return { r: data[i], g: data[i + 1], b: data[i + 2] };
  };
  return { format, width, height, at };
}

/** A colour within 4 of each channel: WebP and JPEG are lossy. */
function near({ r, g, b }: typeof red) {
  return { r: expect.closeTo(r, -0.9), g: expect.closeTo(g, -0.9), b: expect.closeTo(b, -0.9) };
}

const winePreview = () =>
  WinePreview({ params: Promise.resolve({ address: "casa-ferreira", wineId }) });
const cataloguePreview = (address = "casa-ferreira") =>
  CataloguePreview({ params: Promise.resolve({ address }) });

describe("a wine's preview", () => {
  for (const format of ["jpeg", "png", "webp"] as const) {
    it(`is a 1200 x 630 PNG of its photo, a ${format}, fitted whole on a muted background`, async () => {
      api.use(
        answer("/cellar/sellers/casa-ferreira", aSeller({ logoUrl })),
        answer(winePath, aPublicWine({ photoUrl })),
        serve(photoUrl, await anImage(format, red)),
      );

      const response = await winePreview();

      expect(response.status).toBe(200);
      expect(response.headers.get("content-type")).toBe("image/png");
      const image = await read(response);
      expect(image).toMatchObject({ format: "png", width: 1200, height: 630 });
      expect(logLines()).toEqual([]);
      // A 2:3 photo fitted to 630 high is 420 wide, centred: muted on each side.
      expect(image.at(600, 315)).toEqual(near(red));
      expect(image.at(10, 315)).toEqual(muted);
      expect(image.at(1190, 315)).toEqual(muted);
    });
  }

  it("is the seller's logo when the wine has no photo", async () => {
    api.use(
      answer("/cellar/sellers/casa-ferreira", aSeller({ logoUrl })),
      answer(winePath, aPublicWine({ photoUrl: null })),
      serve(logoUrl, await anImage("webp", blue, 400, 200)),
    );

    const image = await read(await winePreview());

    expect(image).toMatchObject({ width: 1200, height: 630 });
    expect(image.at(600, 315)).toEqual(near(blue));
  });

  it("is the muted background alone when the photo can't be read, logged and sent to Sentry", async () => {
    api.use(
      answer("/cellar/sellers/casa-ferreira", aSeller()),
      answer(winePath, aPublicWine({ photoUrl })),
      serve(photoUrl, new TextEncoder().encode("not an image")),
    );

    const response = await winePreview();

    expect(response.status).toBe(200);
    const image = await read(response);
    expect(image).toMatchObject({ width: 1200, height: 630 });
    expect(image.at(600, 315)).toEqual(muted);
    expect(logLines()).toEqual([
      {
        time: expect.any(String),
        level: "error",
        id: "8f1c2a-LIS",
        error: expect.any(String),
        image: photoUrl,
      },
    ]);
    expect(Sentry.captureException).toHaveBeenCalledTimes(1);
  });

  it("is the muted background alone when the photo can't be fetched, logged with its status", async () => {
    api.use(
      answer("/cellar/sellers/casa-ferreira", aSeller()),
      answer(winePath, aPublicWine({ photoUrl })),
      serve(photoUrl, null, 403),
    );
    const setTag = vi.spyOn(Sentry.Scope.prototype, "setTag");

    const image = await read(await winePreview());

    expect(image.at(600, 315)).toEqual(muted);
    expect(logLines()).toEqual([
      {
        time: expect.any(String),
        level: "error",
        id: "8f1c2a-LIS",
        error: `The preview's image answered 403: ${photoUrl}`,
        image: photoUrl,
      },
    ]);
    expect(Sentry.captureException).toHaveBeenCalledWith(
      new Error(`The preview's image answered 403: ${photoUrl}`),
    );
    expect(setTag).toHaveBeenCalledWith("request_id", "8f1c2a-LIS");
    setTag.mockRestore();
  });

  it("answers 404 for a wine with neither a photo nor the seller's logo", async () => {
    api.use(
      answer("/cellar/sellers/casa-ferreira", aSeller({ logoUrl: null })),
      answer(winePath, aPublicWine({ photoUrl: null })),
    );

    expect((await winePreview()).status).toBe(404);
  });

  it("answers 404 for a wine that isn't published", async () => {
    api.use(
      answer("/cellar/sellers/casa-ferreira", aSeller({ logoUrl })),
      refuse(winePath, 404, "cellar.wine.not_found"),
    );

    expect((await winePreview()).status).toBe(404);
  });

  it("answers 404 when no seller has the address", async () => {
    api.use(refuse("/cellar/sellers/casa-ferreira", 404, "cellar.seller.not_found"));

    expect((await winePreview()).status).toBe(404);
  });
});

describe("a catalogue's preview", () => {
  it("is a 1200 x 630 PNG of the seller's logo, fitted whole on a muted background", async () => {
    api.use(
      answer("/cellar/sellers/casa-ferreira", aSeller({ logoUrl })),
      serve(logoUrl, await anImage("webp", blue, 400, 400)),
    );

    const response = await cataloguePreview();

    expect(response.headers.get("content-type")).toBe("image/png");
    const image = await read(response);
    expect(image).toMatchObject({ format: "png", width: 1200, height: 630 });
    expect(image.at(600, 315)).toEqual(near(blue));
    expect(image.at(10, 315)).toEqual(muted);
  });

  it("answers 404 for a seller with no logo", async () => {
    api.use(answer("/cellar/sellers/casa-ferreira", aSeller({ logoUrl: null })));

    expect((await cataloguePreview()).status).toBe(404);
  });

  it("answers 404 when no seller has the address", async () => {
    api.use(refuse("/cellar/sellers/nobody", 404, "cellar.seller.not_found"));

    expect((await cataloguePreview("nobody")).status).toBe(404);
  });
});
