import { color } from "@cantilevr/lume-tokens";

type Props = {
  /** The image, as PNG, already fitted within the preview; none draws the background alone. */
  image?: { src: string; width: number; height: number };
};

/**
 * A link preview's picture, drawn by Next.js's `ImageResponse`, which takes inline styles only: the
 * image fitted whole, centred on a muted background.
 */
function PreviewImage({ image }: Props) {
  return (
    <div
      style={{
        display: "flex",
        width: "100%",
        height: "100%",
        alignItems: "center",
        justifyContent: "center",
        background: color.muted,
      }}
    >
      {image && (
        // eslint-disable-next-line @next/next/no-img-element -- drawn by ImageResponse, not a browser
        <img src={image.src} width={image.width} height={image.height} alt="" />
      )}
    </div>
  );
}

export { PreviewImage };
