import { color } from "@cantilevr/lume-tokens";
import * as Sentry from "@sentry/nextjs";
import { headers } from "next/headers";
import sharp from "sharp";
import { log } from "@/platform/observability/log";
import { requestIdHeader } from "@/platform/observability/request";

/** A link preview's size, the one chat apps and search engines show whole. */
const previewSize = { width: 1200, height: 630 };

/**
 * A link preview of a photo or a logo, from `files.lumeserve.com`, drawn with `sharp`: a PNG,
 * `previewSize`, the image fitted whole and centred on the muted background, or the background
 * alone when it can't be read. A palette PNG, so a photo's preview stays near 100 KB, under what
 * chat apps take.
 */
async function previewOf(url: string) {
  const image = await fittedImageOf(url);
  const png = await sharp({ create: { ...previewSize, channels: 3, background: color.muted } })
    .composite(image ? [{ input: image, gravity: "centre" }] : [])
    .png({ palette: true })
    .toBuffer();
  return new Response(new Uint8Array(png), { headers: { "Content-Type": "image/png" } });
}

/**
 * The image at the address, fitted within the preview. Not cached, as the API's answers aren't, and
 * given 10 seconds, as an API call is. None when it can't be fetched or read, which is logged as an
 * error line and sent to Sentry, with the request's id, since the preview still answers 200.
 */
async function fittedImageOf(url: string) {
  try {
    const response = await fetch(url, { cache: "no-store", signal: AbortSignal.timeout(10_000) });
    if (!response.ok) throw new Error(`The preview's image answered ${response.status}: ${url}`);
    return await sharp(await response.arrayBuffer())
      .resize({ ...previewSize, fit: "inside" })
      .png()
      .toBuffer();
  } catch (error) {
    const id = (await headers()).get(requestIdHeader) ?? "";
    log("error", { id, error: error instanceof Error ? error.message : String(error), image: url });
    Sentry.withScope((scope) => {
      scope.setTag("request_id", id);
      scope.setContext("preview", { image: url });
      Sentry.captureException(error);
    });
    return undefined;
  }
}

export { previewOf, previewSize };
