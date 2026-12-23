import { color } from "@cantilevr/lume-tokens";
import sharp from "sharp";
import { reportFailure } from "@/platform/observability/failure";

/** A link preview's size, the one chat apps and search engines show whole. */
const previewSize = { width: 1200, height: 630 };

async function previewOf(url: string) {
  const image = await fittedImageOf(url);
  const png = await sharp({ create: { ...previewSize, channels: 3, background: color.muted } })
    .composite(image ? [{ input: image, gravity: "centre" }] : [])
    // A palette PNG keeps a photo's preview near 100 KB, under what chat apps take.
    .png({ palette: true })
    .toBuffer();
  return new Response(new Uint8Array(png), { headers: { "Content-Type": "image/png" } });
}

async function fittedImageOf(url: string) {
  try {
    const response = await fetch(url, { cache: "no-store", signal: AbortSignal.timeout(10_000) });
    if (!response.ok) throw new Error(`The preview's image answered ${response.status}: ${url}`);
    return await sharp(await response.arrayBuffer())
      .resize({ ...previewSize, fit: "inside" })
      .png()
      .toBuffer();
  } catch (error) {
    await reportFailure(error, "preview", { image: url });
    return undefined;
  }
}

export { previewOf, previewSize };
