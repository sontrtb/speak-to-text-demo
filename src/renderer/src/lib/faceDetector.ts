import {
  createDetector,
  SupportedModels
} from "@tensorflow-models/face-landmarks-detection";
import type {FaceLandmarksDetector, MediaPipeFaceMeshMediaPipeModelConfig, MediaPipeFaceMeshTfjsModelConfig} from "@tensorflow-models/face-landmarks-detection";

let detector: FaceLandmarksDetector | null = null;
let loadingPromise: Promise<FaceLandmarksDetector> | null = null;

export async function getFaceDetector(): Promise<FaceLandmarksDetector> {
  if (detector) return detector;

  // nếu đang load rồi thì đợi
  if (loadingPromise) return loadingPromise;

  const model = SupportedModels.MediaPipeFaceMesh;

  const detectorConfig:
    | MediaPipeFaceMeshMediaPipeModelConfig
    | MediaPipeFaceMeshTfjsModelConfig = {
    runtime: "mediapipe",
    solutionPath: "https://cdn.jsdelivr.net/npm/@mediapipe/face_mesh",
    refineLandmarks: true,
    maxFaces: 1,
  };

  loadingPromise = createDetector(model, detectorConfig);

  detector = await loadingPromise;
  return detector;
}