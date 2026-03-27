import { CONF_THRESHOLD, IOU_THRESHOLD } from "./config.js";
import { IDetectionData } from "./types/index.js";

function iou(a, b) {
  const x1 = Math.max(a.x1, b.x1);
  const y1 = Math.max(a.y1, b.y1);
  const x2 = Math.min(a.x2, b.x2);
  const y2 = Math.min(a.y2, b.y2);
  const inter = Math.max(0, x2 - x1) * Math.max(0, y2 - y1);
  const aArea = (a.x2 - a.x1) * (a.y2 - a.y1);
  const bArea = (b.x2 - b.x1) * (b.y2 - b.y1);
  return inter / (aArea + bArea - inter);
}

export function nms(detections: IDetectionData[]) {
  detections.sort((a, b) => b.score - a.score);
  const kept: IDetectionData[] = [];
  while (detections.length > 0) {
    const best = detections.shift();
    if (best) {
      kept.push(best);
    }
    detections = detections.filter(d => iou(best, d) < IOU_THRESHOLD);
  }
  return kept;
}

export function parseDetections(output: Float32Array): IDetectionData[] {
  const numAnchors = 8400;
  const detections: IDetectionData[] = [];

  for (let i = 0; i < numAnchors; i++) {
    const score = output[4 * numAnchors + i];
    if (score < CONF_THRESHOLD) continue;

    const cx = output[0 * numAnchors + i];
    const cy = output[1 * numAnchors + i];
    const w = output[2 * numAnchors + i];
    const h = output[3 * numAnchors + i];

    detections.push({
      x1: cx - w / 2,
      y1: cy - h / 2,
      x2: cx + w / 2,
      y2: cy + h / 2,
      score
    });
  }

  return nms(detections);
}