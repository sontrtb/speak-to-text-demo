import * as ort from "onnxruntime-node";
import { createCanvas, Image } from "canvas";
import { WIDTH, HEIGHT, TILE_STRIDE, CACHE_TTL, GUEST_CACHE_TTL, WIDTH_CAM, HEIGHT_CAM } from "./config";
import { getSession } from "./model";
import { preprocess } from "./imageUtils";
import { parseDetections, mergeNms } from "./detection";
import { facesCrops } from "./faceCrop";
import { getEmbedSession } from "./embedModel";
import { callRecognitionAPI } from "./api";
import { ICacheFace, IUserDataFaceSearch, OnNewFaceDetected } from "./types";

const cache: ICacheFace[] = [];

const GUEST_USER: IUserDataFaceSearch = { userName: "anonymous" };

const SIMILARITY_THRESHOLD = 0.75;

let onNewFaceDetected: OnNewFaceDetected | null = null;

export function setOnNewFaceDetectedListener(listener: OnNewFaceDetected | null) {
  onNewFaceDetected = listener;
}

function cosineSimilarity(a: number[], b: number[]) {
  let dot = 0, normA = 0, normB = 0;

  for (let i = 0; i < a.length; i++) {
    dot += a[i] * b[i];
    normA += a[i] * a[i];
    normB += b[i] * b[i];
  }

  return dot / (Math.sqrt(normA) * Math.sqrt(normB));
}

// normalize vector
function normalize(vec: number[]) {
  let sum = 0;
  for (let i = 0; i < vec.length; i++) sum += vec[i] * vec[i];
  const norm = Math.sqrt(sum);
  return vec.map(v => v / norm);
}

// check cache
function findMatchedFace(embedding: number[]): ICacheFace | null {
  const now = Date.now();

  // clear expired entries (khách: TTL ngắn, không gia hạn khi khớp lại)
  for (let i = cache.length - 1; i >= 0; i--) {
    const ttl = cache[i].isGuest ? GUEST_CACHE_TTL : CACHE_TTL;
    if (now - cache[i].lastSeen > ttl) {
      cache.splice(i, 1);
    }
  }

  for (const item of cache) {
    const sim = cosineSimilarity(item.embedding, embedding);
    if (sim > SIMILARITY_THRESHOLD) {
      if (!item.isGuest) {
        item.lastSeen = now;
      }
      return item;
    }
  }

  return null;
}

function addFaceToCache(embedding: number[], user: IUserDataFaceSearch, isGuest = false) {
  const userName = user.userName
  cache.push({ embedding, userName, lastSeen: Date.now(), isGuest });
}

// ================= PREPROCESS FACE =================
function preprocessFaceFromCanvas(faceCanvas) {
  const ctx = faceCanvas.getContext("2d");
  const { width, height } = faceCanvas;

  const imageData = ctx.getImageData(0, 0, width, height).data;
  const floatData = new Float32Array(3 * 112 * 112);

  for (let i = 0; i < 112 * 112; i++) {
    const r = imageData[i * 4];
    const g = imageData[i * 4 + 1];
    const b = imageData[i * 4 + 2];

    floatData[i] = (r - 127.5) / 128;
    floatData[i + 112 * 112] = (g - 127.5) / 128;
    floatData[i + 2 * 112 * 112] = (b - 127.5) / 128;
  }

  return floatData;
}

// ================= LOAD BUFFER → CANVAS =================
function loadBufferToCanvas(buffer, targetW = 112, targetH = 112) {
  return new Promise((resolve, reject) => {
    const img = new Image();

    img.onload = () => {
      const canvas = createCanvas(targetW, targetH);
      const ctx = canvas.getContext("2d");
      ctx.drawImage(img, 0, 0, targetW, targetH);
      resolve(canvas);
    };

    img.onerror = (err) => reject(new Error(`Failed to load face buffer: ${err}`));

    // node-canvas Image.src chấp nhận Buffer JPEG/PNG trực tiếp
    img.src = buffer;
  });
}

/**
 * Sinh danh sách tọa độ bắt đầu của từng tile theo một trục.
 * Ô cuối cùng được lùi ngược (snap-back) sao cho luôn có đúng `tileSize` px
 * → không bao giờ có tile nhỏ hơn model input → không stretch.
 */
function getTilePositions(totalSize: number, tileSize: number, stride: number): number[] {
  if (totalSize <= tileSize) return [0];
  const positions: number[] = [];
  for (let pos = 0; pos < totalSize; pos += stride) {
    const snapped = Math.min(pos, totalSize - tileSize);
    if (positions.length === 0 || positions[positions.length - 1] !== snapped) {
      positions.push(snapped);
    }
  }
  return positions;
}

// ================= MAIN =================
export async function runInference(canvas) {
  try {
    const session = getSession();
    const inputName = session.inputNames[0];
    const tileCanvas = createCanvas(WIDTH, HEIGHT);
    const tctx = tileCanvas.getContext("2d");

    const merged: { x1: number; y1: number; x2: number; y2: number; score: number }[] = [];

    // ===== PASS 1: FULL-FRAME LETTERBOX (bắt mặt lớn/gần camera) =====
    // Giữ đúng tỷ lệ gốc bằng letterbox (pad đen 2 bên), không stretch.
    const lbScale = Math.min(WIDTH / WIDTH_CAM, HEIGHT / HEIGHT_CAM);
    const lbW = Math.round(WIDTH_CAM * lbScale);
    const lbH = Math.round(HEIGHT_CAM * lbScale);
    const lbOffX = Math.round((WIDTH - lbW) / 2);
    const lbOffY = Math.round((HEIGHT - lbH) / 2);

    tctx.fillStyle = "#000000";
    tctx.fillRect(0, 0, WIDTH, HEIGHT);
    tctx.drawImage(canvas, 0, 0, WIDTH_CAM, HEIGHT_CAM, lbOffX, lbOffY, lbW, lbH);

    const lbInput = preprocess(tctx.getImageData(0, 0, WIDTH, HEIGHT).data);
    const lbTensor = new ort.Tensor("float32", lbInput, [1, 3, HEIGHT, WIDTH]);
    const lbResults = await session.run({ [inputName]: lbTensor });
    const lbFaces = parseDetections(lbResults[session.outputNames[0]].data as Float32Array);

    // Reverse letterbox → toạ độ ảnh gốc
    merged.push(...lbFaces.map((f) => ({
      x1: (f.x1 - lbOffX) / lbScale,
      y1: (f.y1 - lbOffY) / lbScale,
      x2: (f.x2 - lbOffX) / lbScale,
      y2: (f.y2 - lbOffY) / lbScale,
      score: f.score,
    })));

    // ===== PASS 2: TILED INFERENCE (bắt mặt nhỏ/xa camera) =====
    const xs = getTilePositions(WIDTH_CAM, WIDTH, TILE_STRIDE);
    const ys = getTilePositions(HEIGHT_CAM, HEIGHT, TILE_STRIDE);

    for (const ty of ys) {
      for (const tx of xs) {
        // Tile luôn đúng WIDTH×HEIGHT (snap-back đảm bảo không ra ngoài biên)
        tctx.drawImage(canvas, tx, ty, WIDTH, HEIGHT, 0, 0, WIDTH, HEIGHT);
        const imageData = tctx.getImageData(0, 0, WIDTH, HEIGHT).data;
        const inputData = preprocess(imageData);

        const tensor = new ort.Tensor("float32", inputData, [1, 3, HEIGHT, WIDTH]);
        const results = await session.run({ [inputName]: tensor });

        const outputTensor = results[session.outputNames[0]];
        const tileFaces = parseDetections(outputTensor.data as Float32Array);

        // Tile không bị stretch → mapping về ảnh gốc chỉ cần cộng offset (tx, ty)
        merged.push(...tileFaces.map((f) => ({
          x1: f.x1 + tx,
          y1: f.y1 + ty,
          x2: f.x2 + tx,
          y2: f.y2 + ty,
          score: f.score,
        })));
      }
    }

    // mergeNms: gộp box trùng thành UNION thay vì loại bỏ
    // → box cuối luôn bao trọn mặt dù từng tile chỉ detect được một phần
    const faces = mergeNms(merged);

    if (faces.length === 0) return;

    // facesCrops trả về: [{ filename, score, box, buffer }]
    const facesCropsData = await facesCrops(canvas, faces);

    const embedSession = await getEmbedSession();
    const embedInputName = embedSession.inputNames[0];

    for (let i = 0; i < facesCropsData.length; i++) {
      const { buffer, filename } = facesCropsData[i];

      // Load JPEG buffer → Canvas 112x112
      let resizedCanvas;
      try {
        resizedCanvas = await loadBufferToCanvas(buffer, 112, 112);
      } catch (err) {
        console.error(`❌ Không load được face [${filename}]:`, err);
        continue;
      }

      // Preprocess → Float32Array
      const input = preprocessFaceFromCanvas(resizedCanvas);

      const embedTensor = new ort.Tensor("float32", input, [1, 3, 112, 112]);

      const output = await embedSession.run({ [embedInputName]: embedTensor });

      const rawEmbedding = output[embedSession.outputNames[0]].data as Float32Array | number[];
      let embedding = Array.from(rawEmbedding);

      embedding = normalize(embedding);

      // ================= CACHE CHECK =================
      const matched = findMatchedFace(embedding);

      if (matched) {
        // console.log("🟢 Người cũ:", matched.userName || "Unknown");
        continue;
      }

      // ================= NEW FACE =================
      const result = await callRecognitionAPI(buffer);

      if (result?.status && result.data?.account) {
        addFaceToCache(embedding, result.data.account);

        if (onNewFaceDetected) {
          await onNewFaceDetected(result.data.account, embedding);
        }
      } else {
        // Treat as guest: either server returned status=false or API was unreachable (null)
        addFaceToCache(embedding, GUEST_USER, true);

        if (onNewFaceDetected) {
          await onNewFaceDetected(GUEST_USER, embedding);
        }
      }
    }

  } catch (err) {
    console.error("Inference error:", err);
  }
}