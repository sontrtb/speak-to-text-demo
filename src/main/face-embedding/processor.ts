import { startStream } from "./stream";
import { decodeJPEG } from "./imageUtils";
import { runInference } from "./inference";

const JPEG_SOI = Buffer.from([0xff, 0xd8]);
const JPEG_EOI = Buffer.from([0xff, 0xd9]);

let stream: any = null;
let buffer = Buffer.alloc(0);
let processing = false;

async function handleChunk(chunk: Buffer) {
  buffer = Buffer.concat([buffer, chunk]);
  if (processing) return;

  let start = buffer.indexOf(JPEG_SOI);
  let end = buffer.indexOf(JPEG_EOI);

  while (start !== -1 && end !== -1 && end > start) {
    const frame = buffer.slice(start, end + 2);
    buffer = buffer.slice(end + 2);

    processing = true;
    try {
      const { canvas } = await decodeJPEG(frame);
      await runInference(canvas);
    } catch (err) {
      console.error("Lỗi frame:", err);
    } finally {
      processing = false;
    }

    start = buffer.indexOf(JPEG_SOI);
    end = buffer.indexOf(JPEG_EOI);
  }
}

export async function processStream() {
  if (stream) return;

  stream = startStream();
  stream.on("data", handleChunk);
}

export function stopStreamProcessing() {
  if (!stream) return;

  stream.removeListener("data", handleChunk);

  if (typeof (stream as { destroy?: () => void }).destroy === "function") {
    (stream as { destroy: () => void }).destroy();
  }

  stream = null;
  buffer = Buffer.alloc(0);
  processing = false;
}