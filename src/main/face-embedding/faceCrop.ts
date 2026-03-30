import { createCanvas } from "canvas";
import { PADDING } from "./config.js";
import { IFacesCrops } from "./types/index.js";

export async function facesCrops(sourceCanvas, faces) {
  const saved: IFacesCrops[] = [];
  const imgW = sourceCanvas.width;
  const imgH = sourceCanvas.height;

  for (let i = 0; i < faces.length; i++) {
    const face = faces[i];

    // Thêm padding, clamp trong bounds ảnh
    const x1    = Math.max(0, Math.floor(face.x1 - PADDING));
    const y1    = Math.max(0, Math.floor(face.y1 - PADDING));
    const x2    = Math.min(imgW, Math.ceil(face.x2 + PADDING));
    const y2    = Math.min(imgH, Math.ceil(face.y2 + PADDING));
    const cropW = x2 - x1;
    const cropH = y2 - y1;

    // Tạo canvas riêng cho từng khuôn mặt
    const faceCanvas = createCanvas(cropW, cropH);
    const faceCtx    = faceCanvas.getContext("2d");
    faceCtx.drawImage(sourceCanvas, x1, y1, cropW, cropH, 0, 0, cropW, cropH);

    const filename = new Date().getTime().toString()
    const buffer   = faceCanvas.toBuffer("image/jpeg", { quality: 0.95 });

    saved.push({
      filename,
      score: face.score,
      box: { x1, y1, x2, y2 },
      buffer: buffer
    });
  }

  return saved;
}
