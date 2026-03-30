

import { existsSync } from "node:fs";
import { dirname, join } from "node:path";
import { fileURLToPath } from "node:url";

const currentFileDir = dirname(fileURLToPath(import.meta.url));

function resolveModelPath(fileName: string): string {
  const candidates = [
    // Dev: TS source path
    join(process.cwd(), "src", "main", "face-embedding", "models", fileName),
    // Build/runtime: model next to compiled main files
    join(currentFileDir, "models", fileName),
    // Packaged app: extra resources location
    join(process.resourcesPath, "models", fileName),
  ];

  const modelPath = candidates.find((path) => existsSync(path));
  if (!modelPath) {
    throw new Error(
      `Model file not found (${fileName}). Checked: ${candidates.join(", ")}`
    );
  }

  return modelPath;
}

export const FPS = 20;
export const RTSP_URL = "rtsp://admin:d2s%402026@192.168.110.64:554/Streaming/Channels/101";
export const CACHE_TTL = 10000;
/** Thời gian giữ embedding khách trong cache (ms). */
export const GUEST_CACHE_TTL = 2000;

export const MODEL_PATH = resolveModelPath("yolo11n.onnx");
export const MODEL_PATH_FACE_ENBETDING = resolveModelPath("face-net.onnx");
export const WIDTH = 640;
export const HEIGHT = 640;
/** Bước trượt khi chia tile (px). Overlap ≈ WIDTH − TILE_STRIDE (khuyến nghị CCTV ~80–160). */
export const TILE_STRIDE = 160;
export const PADDING = 60;
export const CONF_THRESHOLD = 0.5;
export const IOU_THRESHOLD = 0.45;

export const WIDTH_CAM = 1920
export const HEIGHT_CAM = 1080