import type { Face } from "@tensorflow-models/face-landmarks-detection/dist/types";

// ─── Persistent scan state ────────────────────────────────────────────────────
const _state = {
  scanY: 0,
  scanDir: 1,
  pulse: 0,
  initialized: false,
};

// ─── Helpers ──────────────────────────────────────────────────────────────────

function drawCorners(
  ctx: CanvasRenderingContext2D,
  x: number, y: number, w: number, h: number,
  size = 22
) {
  ctx.save();
  ctx.strokeStyle = "#38bdf8"; // sky-400
  ctx.lineWidth = 4;
  ctx.globalAlpha = 0.9;
  const corners: [number, number, number, number, number, number][] = [
    [x,     y,     x + size, y,     x,     y + size],
    [x + w, y,     x+w-size, y,     x + w, y + size],
    [x,     y + h, x + size, y + h, x,     y+h-size],
    [x + w, y + h, x+w-size, y + h, x + w, y+h-size],
  ];
  corners.forEach(([sx, sy, dx, dy, ex, ey]) => {
    ctx.beginPath();
    ctx.moveTo(dx, dy);
    ctx.lineTo(sx, sy);
    ctx.lineTo(ex, ey);
    ctx.stroke();
  });
  ctx.restore();
}

function drawScanLine(
  ctx: CanvasRenderingContext2D,
  x: number, scanY: number, w: number
) {
  ctx.save();
  ctx.strokeStyle = "rgba(56,189,248,0.85)"; // sky-400
  ctx.lineWidth = 2;
  ctx.beginPath();
  ctx.moveTo(x, scanY);
  ctx.lineTo(x + w, scanY);
  ctx.stroke();

  // Glow band
  ctx.fillStyle = "rgba(56,189,248,0.10)";
  ctx.fillRect(x, scanY - 8, w, 16);
  ctx.restore();
}

function drawKeypoints(
  ctx: CanvasRenderingContext2D,
  keypoints: Face["keypoints"],
  scanY: number
) {
  ctx.save();
  // Draw every 3rd point to cut iterations by 3x
  for (let i = 0; i < keypoints.length; i += 3) {
    const kp = keypoints[i];
    const near = Math.abs(kp.y - scanY) < 20;
    ctx.beginPath();
    ctx.arc(kp.x, kp.y, near ? 1.4 : 0.8, 0, Math.PI * 2);
    ctx.fillStyle = near ? "rgba(56,189,248,0.95)" : "rgba(125,211,252,0.4)"; // sky-400 / sky-300
    ctx.fill();
  }
  ctx.restore();
}

function drawHUD(
  ctx: CanvasRenderingContext2D,
  box: Face["box"],
  pulse: number,
  scanY: number
) {
  const { xMin: x, yMin: y, width: w, height: h } = box;
  const pct = Math.max(0, Math.min(100, Math.floor(((scanY - y) / h) * 100)));
  ctx.save();
  ctx.font = "bold 10px 'Courier New', monospace";
  ctx.fillStyle = "#7dd3fc"; // sky-300
  ctx.globalAlpha = 0.85;
  ctx.fillText("XÁC THỰC KHUÔN MẶT", x + 2, y - 7);
  ctx.fillText(`QUÉT  ${pct.toString().padStart(3, "0")}%`, x + 2, y + h + 14);
  // Blink dot
  if (Math.sin(pulse * 3) > 0.3) {
    ctx.globalAlpha = 0.95;
    ctx.fillStyle = "#38bdf8"; // sky-400
    ctx.fillRect(x + w + 6, y + 5, 6, 6);
  }
  ctx.restore();
}

// ─── Main ─────────────────────────────────────────────────────────────────────

const drawMesh = (
  faces: Face[],
  canvas?: HTMLCanvasElement
) => {
  if (!canvas) return;

  const ctx = canvas.getContext("2d");
  if (!ctx) return;

  ctx.clearRect(0, 0, canvas.width, canvas.height);

  if (faces.length === 0) {
    _state.initialized = false;
    return;
  }

  const face = faces[0];
  const { box, keypoints } = face;
  const { xMin: bx, yMin: by, width: bw, height: bh } = box;

  if (!_state.initialized) {
    _state.scanY = by;
    _state.initialized = true;
  }

  _state.pulse += 0.055;
  _state.scanY += bh * 0.013 * _state.scanDir;
  if (_state.scanY >= by + bh) { _state.scanY = by + bh; _state.scanDir = -1; }
  if (_state.scanY <= by)      { _state.scanY = by;      _state.scanDir =  1; }

  const { pulse, scanY } = _state;

  drawKeypoints(ctx, keypoints, scanY);
  drawScanLine(ctx, bx, scanY, bw);

  // Bounding box
  ctx.save();
  ctx.strokeStyle = "rgba(56,189,248,0.25)"; // sky-400
  ctx.lineWidth = 1.5;
  ctx.strokeRect(bx, by, bw, bh);
  ctx.restore();

  drawCorners(ctx, bx, by, bw, bh);
  drawHUD(ctx, box, pulse, scanY);
};

export default drawMesh;