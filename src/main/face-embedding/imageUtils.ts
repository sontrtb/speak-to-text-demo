// ================= IMAGE UTILS =================
import { createCanvas, loadImage } from "canvas";
import { WIDTH, HEIGHT } from "./config.js";

/**
 * Decode buffer JPEG thành canvas + imageData.
 */
export async function decodeJPEG(buffer) {
  const img = await loadImage(buffer);
  const canvas = createCanvas(WIDTH, HEIGHT);
  const ctx = canvas.getContext("2d");
  ctx.drawImage(img, 0, 0, WIDTH, HEIGHT);
  return { canvas, ctx, imageData: ctx.getImageData(0, 0, WIDTH, HEIGHT).data };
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