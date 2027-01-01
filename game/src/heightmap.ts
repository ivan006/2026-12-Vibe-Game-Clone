// One opaque pixel per vertex. The top row faces positive Z.
export const palette = new Map<number, number>([
  [0x00a2e8, -0.65],
  [0x22b14c, 0],
  [0xb5e61d, 0.2],
  [0xefe4b0, 0.4],
  [0xfff200, 0.6],
  [0xff7f27, 0.8],
  [0xb97a57, 1.8],
  [0xc3c3c3, 2.4],
  [0xffffff, 3],
]);

export function decode(
  width: number,
  height: number,
  pixels: Uint8ClampedArray,
  side: number,
) {
  if (width !== side || height !== side || pixels.length !== side * side * 4)
    throw Error("Expected a " + side + " × " + side + " PNG.");
  const values = new Array<number>(side * side);
  for (let i = 0; i < values.length; i++) {
    const x = i % side,
      y = Math.floor(i / side),
      k = 4 * i;
    const rgb = pixels[k] * 65536 + pixels[k + 1] * 256 + pixels[k + 2];
    const level = palette.get(rgb);
    if (level === undefined || pixels[k + 3] !== 255)
      throw Error(
        "Invalid colour or transparency at pixel (" +
          x +
          ", " +
          y +
          "). Use an opaque palette colour.",
      );
    values[(side - 1 - y) * side + x] = level;
  }
  return values;
}

export async function loadHeightmap(side: number) {
  try {
    const response = await fetch("./heightmap.png", { cache: "no-store" });
    if (!response.ok) throw Error("File unavailable.");
    const image = await createImageBitmap(await response.blob(), {
      colorSpaceConversion: "none",
    });
    try {
      const canvas = document.createElement("canvas");
      canvas.width = image.width;
      canvas.height = image.height;
      const ctx = canvas.getContext("2d")!;
      ctx.drawImage(image, 0, 0);
      return decode(
        image.width,
        image.height,
        ctx.getImageData(0, 0, image.width, image.height).data,
        side,
      );
    } finally {
      image.close();
    }
  } catch (error) {
    const notice = document.createElement("pre");
    notice.textContent = "heightmap.png — " + String(error);
    notice.style.cssText =
      "position:fixed;inset:0;background:#132737;color:white;padding:2em;z-index:9999;white-space:pre-wrap";
    document.body.append(notice);
    throw error;
  }
}
