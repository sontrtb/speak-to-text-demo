import { startStream } from "./stream";
import { decodeJPEG } from "./imageUtils";
import { runInference } from "./inference";

const JPEG_SOI = Buffer.from([0xff, 0xd8]);
const JPEG_EOI = Buffer.from([0xff, 0xd9]);

export async function processStream() {
  const stream = startStream();
  let buffer     = Buffer.alloc(0);
  let processing = false;

  stream.on("data", async (chunk) => {
    buffer = Buffer.concat([buffer, chunk]);
    if (processing) return;

    let start = buffer.indexOf(JPEG_SOI);
    let end   = buffer.indexOf(JPEG_EOI);

    while (start !== -1 && end !== -1 && end > start) {
      const frame = buffer.slice(start, end + 2);
      buffer = buffer.slice(end + 2);

      processing = true;
      try {
        const { canvas, imageData } = await decodeJPEG(frame);
        await runInference(canvas, imageData);
      } catch (err) {
        console.error("Lỗi frame:", err);
      } finally {
        processing = false;
      }

      start = buffer.indexOf(JPEG_SOI);
      end   = buffer.indexOf(JPEG_EOI);
    }
  });
}