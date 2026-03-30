// ================= IMAGE UTILS =================
import { createCanvas, loadImage } from "canvas";
import { WIDTH, HEIGHT } from "./config.js";

export type DecodedFrame = {
  canvas: ReturnType<typeof createCanvas>;
  ctx: ReturnType<ReturnType<typeof createCanvas>["getContext"]>;
  width: number;
  height: number;
};

/**
 * Decode buffer JPEG thành canvas đúng kích thước gốc (dùng cho tiling + crop mặt).
 */
export async function decodeJPEG(buffer: Buffer): Promise<DecodedFrame> {
  const img = await loadImage(buffer);
  const width = img.width;
  const height = img.height;
  const canvas = createCanvas(width, height);
  const ctx = canvas.getContext("2d");
  ctx.drawImage(img, 0, 0);
  return { canvas, ctx, width, height };
}

/**
 * Chuyển imageData thành Float32Array chuẩn CHW (channel-first) cho ONNX.
 */
export function preprocess(imageData) {
  const input = new Float32Array(3 * WIDTH * HEIGHT);
  for (let i = 0; i < WIDTH * HEIGHT; i++) {
    input[i]                    = imageData[i * 4]     / 255.0; // R
    input[i + WIDTH * HEIGHT]   = imageData[i * 4 + 1] / 255.0; // G
    input[i + 2 * WIDTH * HEIGHT] = imageData[i * 4 + 2] / 255.0; // B
  }
  return input;
}