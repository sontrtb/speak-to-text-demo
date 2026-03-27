import sharp from "sharp";

export async function preprocessFace(faceBuffer) {
  const { data } = await sharp(faceBuffer)
    .resize(112, 112)
    .removeAlpha()
    .raw()
    .toBuffer({ resolveWithObject: true });

  const floatData = new Float32Array(3 * 112 * 112);

  for (let i = 0; i < 112 * 112; i++) {
    const r = data[i * 3];
    const g = data[i * 3 + 1];
    const b = data[i * 3 + 2];

    floatData[i] = (r - 127.5) / 128;
    floatData[i + 112 * 112] = (g - 127.5) / 128;
    floatData[i + 2 * 112 * 112] = (b - 127.5) / 128;
  }

  return floatData;
}