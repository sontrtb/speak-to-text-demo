import { loadModel } from "./model";
import { loadModelEmbed } from "./embedModel";
import { processStream, stopStreamProcessing } from "./processor";
import { setOnNewFaceDetectedListener } from "./inference";
import { IUserDataFaceSearch } from "./types";

let initialized = false;
let embeddingEnabled = false;

async function ensureModelsLoaded() {
  if (initialized) return;
  await loadModel();
  await loadModelEmbed();
  initialized = true;
}

export async function enableFaceEmbedding() {
  if (embeddingEnabled) return;
  await ensureModelsLoaded();
  await processStream();
  embeddingEnabled = true;
}

export function disableFaceEmbedding() {
  if (!embeddingEnabled) return;
  stopStreamProcessing();
  embeddingEnabled = false;
}

export function onNewFaceDetected(
  listener: ((result?: IUserDataFaceSearch, embedding?: number[]) => void | Promise<void>) | null
) {
  setOnNewFaceDetectedListener(listener);
}

export default enableFaceEmbedding;