// ================= MODEL =================
import * as ort from "onnxruntime-node";
import { MODEL_PATH_FACE_ENBETDING } from "./config.js";

let sessionEmbed;

export async function loadModelEmbed() {
  sessionEmbed = await ort.InferenceSession.create(MODEL_PATH_FACE_ENBETDING);
  console.log("ONNX model loaded");
  console.log("Input names:", sessionEmbed.inputNames);
  console.log("Output names:", sessionEmbed.outputNames);
}

export function getEmbedSession() {
  if (!sessionEmbed) throw new Error("Model chưa được load. Gọi loadModel() trước.");
  return sessionEmbed;
}