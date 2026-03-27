import { loadModel } from "./model";
import { loadModelEmbed } from "./embedModel";
import { processStream } from "./processor";

async function faceEmbedding() {
  await loadModel();
  await loadModelEmbed();
  await processStream();
}

export default faceEmbedding