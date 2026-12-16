import { ImageResponse } from "next/og";
import sharp from "sharp";
import { PreviewImage } from "@/ui/preview-image";

/** A link preview's size, the one chat apps and search engines show whole. */
const previewSize = { width: 1200, height: 630 };

/**
 * A link preview of a photo or a logo, from `files.lumeserve.com`: a PNG, `previewSize`, the image
 * fitted whole on a muted background, or the background alone when it can't be read.
 */
async function previewOf(url: string) {
  return new ImageResponse(<PreviewImage image={await pngOf(url)} />, previewSize);
}

/**
 * The image at the address, fitted within the preview and turned into PNG with `sharp`, as a data
 * address: `ImageResponse` reads only PNG and JPEG, and a photo can be 5 MB. Not cached, as the
 * API's answers aren't, and given 10 seconds, as an API call is. None when it can't be fetched or
 * read.
 */
async function pngOf(url: string) {
  try {
    const response = await fetch(url, { cache: "no-store", signal: AbortSignal.timeout(10_000) });
    if (!response.ok) return undefined;
    const { data, info } = await sharp(await response.arrayBuffer())
      .resize({ ...previewSize, fit: "inside" })
      .png()
      .toBuffer({ resolveWithObject: true });
    return {
      src: `data:image/png;base64,${data.toString("base64")}`,
      width: info.width,
      height: info.height,
    };
  } catch {
    return undefined;
  }
}

export { previewOf, previewSize };
