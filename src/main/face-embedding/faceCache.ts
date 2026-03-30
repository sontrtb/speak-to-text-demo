import { ICacheFace } from "./types";

const cache: ICacheFace[] = [];
const CACHE_TTL = 10000; // 10 giây
const SIMILARITY_THRESHOLD = 0.75;

export function cosineSimilarity(a: number[], b: number[]) {
  let dot = 0, normA = 0, normB = 0;

  for (let i = 0; i < a.length; i++) {
    dot += a[i] * b[i];
    normA += a[i] * a[i];
    normB += b[i] * b[i];
  }

  return dot / (Math.sqrt(normA) * Math.sqrt(normB));
}

// 👉 kiểm tra có phải người cũ không
export function findMatchedFace(embedding) {
  const now = Date.now();

  // clear cache cũ
  for (let i = cache.length - 1; i >= 0; i--) {
    if (now - cache[i].lastSeen > CACHE_TTL) {
      cache.splice(i, 1);
    }
  }

  for (const item of cache) {
    const sim = cosineSimilarity(item.embedding, embedding);
    if (sim > SIMILARITY_THRESHOLD) {
      item.lastSeen = now; // update
      return item;
    }
  }

  return null;
}

// 👉 thêm face mới
export function addFaceToCache(embedding: number[], userName: string) {
  cache.push({
    embedding,
    userName,
    lastSeen: Date.now()
  });
}