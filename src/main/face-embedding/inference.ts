import * as ort from "onnxruntime-node";
import { WIDTH, HEIGHT, CACHE_TTL } from "./config";
import { getSession } from "./model";
import { preprocess } from "./imageUtils";
import { parseDetections } from "./detection";
import { facesCrops } from "./faceCrop";
import { getEmbedSession } from "./embedModel";
import { createCanvas, Image } from "canvas";
import { callRecognitionAPI } from "./api";
import { ICacheFace } from "./types";

const cache: ICacheFace[] = [];

const SIMILARITY_THRESHOLD = 0.75;

function cosineSimilarity(a, b) {
  let dot = 0, normA = 0, normB = 0;

  for (let i = 0; i < a.length; i++) {
    dot += a[i] * b[i];
    normA += a[i] * a[i];
    normB += b[i] * b[i];
  }

  return dot / (Math.sqrt(normA) * Math.sqrt(normB));
}

// normalize vector
function normalize(vec) {
  let sum = 0;
  for (let i = 0; i < vec.length; i++) sum += vec[i] * vec[i];
  const norm = Math.sqrt(sum);
  return vec.map(v => v / norm);
}

// check cache
function findMatchedFace(embedding) {
  const now = Date.now();

  // clear expired entries
  for (let i = cache.length - 1; i >= 0; i--) {
    if (now - cache[i].lastSeen > CACHE_TTL) {
      cache.splice(i, 1);
    }
  }

  for (const item of cache) {
    const sim = cosineSimilarity(item.embedding, embedding);
    if (sim > SIMILARITY_THRESHOLD) {
      item.lastSeen = now;
      return item;
    }
  }

  return null;
}

function addFaceToCache(embedding, name = null) {
  cache.push({ embedding, name, lastSeen: Date.now() });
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

    floatData[i]                 = (r - 127.5) / 128;
    floatData[i + 112 * 112]     = (g - 127.5) / 128;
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

// ================= MAIN =================
export async function runInference(canvas, imageData) {
  try {
    const session = getSession();
    const inputData = preprocess(imageData);
    const inputName = session.inputNames[0];

    const tensor = new ort.Tensor("float32", inputData, [1, 3, HEIGHT, WIDTH]);
    const results = await session.run({ [inputName]: tensor });

    const outputTensor = results[session.outputNames[0]];
    const faces = parseDetections(outputTensor.data);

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

      let embedding = Array.from(output[embedSession.outputNames[0]].data);

      console.log("embedding", embedding)

      embedding = normalize(embedding);

      // ================= CACHE CHECK =================
      const matched = findMatchedFace(embedding);

      if (matched) {
        console.log("🟢 Người cũ:", matched.name || "Unknown");
        continue;
      }

      // ================= NEW FACE =================
      console.log("🔴 Người mới → gọi API");

      const result = await callRecognitionAPI(embedding);
      addFaceToCache(embedding, result?.name);

      console.log("👤 Xin chào:", result?.name || "Unknown");
    }

  } catch (err) {
    console.error("Inference error:", err);
  }
}