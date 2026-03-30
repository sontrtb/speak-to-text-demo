import axios from "axios";
import { IFaceSearchRes } from "./types";
// import path from "node:path";
// import fs from "node:fs";
// import os from "node:os";
// import { pathToFileURL } from "node:url";

const apiClient = axios.create({
  baseURL: "https://smr.d2s.com.vn:12000/api",
  timeout: 30000,
});

async function callRecognitionAPI(jpgBuffer: Buffer): Promise<IFaceSearchRes | null> {
  // const previewPath = path.join(os.tmpdir(), `smr-face-upload-${Date.now()}.jpg`);
  // fs.writeFileSync(previewPath, jpgBuffer);
  // const previewUrl = pathToFileURL(previewPath).href;
  // console.log("[callRecognitionAPI] File gửi lên:", {
  //   fieldName: "File",
  //   filename: "face.jpg",
  //   bytes: jpgBuffer.length,
  //   previewPath,
  //   previewUrl,
  // });

  const formData = new FormData();
  const blob = new Blob([new Uint8Array(jpgBuffer)], { type: "image/jpeg" });
  formData.append("File", blob, "face.jpg");

  try {
    const { data } = await apiClient.post<IFaceSearchRes>(
      "/FaceCamera/CheckFaceAccount",
      formData,
      {
        headers: {
          // Keep consistent with the renderer-side implementation.
          // The server expects multipart/form-data payload.
          "Content-Type": "multipart/form-data",
        },
      },
    );

    return data;
  } catch (err) {
    console.log("callRecognitionApiErr", err);
    return null;
  }
}

export { callRecognitionAPI };
