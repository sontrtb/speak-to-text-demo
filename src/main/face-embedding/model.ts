import * as ort from "onnxruntime-node";
import { MODEL_PATH } from "./config.js";

let session;

export async function loadModel() {
  session = await ort.InferenceSession.create(MODEL_PATH);
  console.log("ONNX model loaded");
  console.log("Input names:", session.inputNames);
  console.log("Metadata:", session.inputMetadata);
  console.log("Output names:", session.outputNames);
}

export function getSession() {
  if (!session) throw new Error("Model chưa được load. Gọi loadModel() trước.");
  return session;
}