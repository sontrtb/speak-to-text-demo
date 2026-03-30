import { startStream } from "./stream";
import { decodeJPEG } from "./imageUtils";
import { runInference } from "./inference";

const JPEG_SOI = Buffer.from([0xff, 0xd8]);
const JPEG_EOI = Buffer.from([0xff, 0xd9]);

let stream: any = null;
let buffer = Buffer.alloc(0);
let processing = false;

// Max bytes to keep in memory (avoid unbounded backlog growth)
const MAX_BUFFER_BYTES = 8 * 1024 * 1024;

/**
 * Extract the latest complete JPEG frame from `buffer`.
 * Any older complete frames will be discarded to reduce latency.
 */
function extractLatestCompleteFrame(): Buffer | null {
  let lastFrame: Buffer | null = null;

  while (true) {
    const start = buffer.indexOf(JPEG_SOI);
    if (start === -1) {
      // Keep only a small tail so we can still detect a future SOI.
      if (buffer.length > JPEG_SOI.length) buffer = buffer.slice(-JPEG_SOI.length);
      return lastFrame;
    }

    const end = buffer.indexOf(JPEG_EOI, start + JPEG_SOI.length);
    if (end === -1) {
      // Incomplete frame: discard leading garbage, keep from SOI.
      if (start > 0) buffer = buffer.slice(start);
      return lastFrame;
    }

    // Found a complete frame. Save it, then continue to see if a newer one exists.
    lastFrame = buffer.slice(start, end + 2);
    buffer = buffer.slice(end + 2);
    // Continue loop to overwrite lastFrame with newer frames.
  }
}

async function processLatestFrameLoop() {
  if (processing) return;
  processing = true;

  try {
    while (true) {
      const frame = extractLatestCompleteFrame();
      if (!frame) break;

      try {
        const { canvas } = await decodeJPEG(frame);
        await runInference(canvas);
      } catch (err) {
        console.error("Lỗi frame:", err);
      }
    }
  } finally {
    processing = false;
  }
}

async function handleChunk(chunk: Buffer) {
  buffer = Buffer.concat([buffer, chunk]);
  if (buffer.length > MAX_BUFFER_BYTES) {
    // If we're too far behind, drop the oldest data and keep only the tail.
    buffer = buffer.slice(-MAX_BUFFER_BYTES);
  }

  // Latency control: always process the latest complete frame, not all queued frames.
  if (!processing) {
    void processLatestFrameLoop();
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