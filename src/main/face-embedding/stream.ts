import ffmpeg from "fluent-ffmpeg";
import { RTSP_URL, FPS, WIDTH_CAM, HEIGHT_CAM } from "./config.js";

/**
 * Khởi động luồng RTSP và trả về pipe stream MJPEG.
 */
export function startStream() {
  return ffmpeg(RTSP_URL)
    .addInputOption("-rtsp_transport", "tcp")
    .outputOptions([
      "-f image2pipe",
      `-vf fps=${FPS},scale=${WIDTH_CAM}:${HEIGHT_CAM}`,
      "-vcodec mjpeg"
    ])
    .on("error", err => console.error("FFmpeg error:", err))
    .pipe();
}