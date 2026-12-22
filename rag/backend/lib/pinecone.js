import { Pinecone } from "@pinecone-database/pinecone";
import { DIMENSION } from "./gemini.js";

let ready;
async function setup() {
  const pc = new Pinecone({ apiKey: process.env.PINECONE_API_KEY });
  const name = process.env.PINECONE_INDEX || "rag-chatbot";
  await pc.createIndex({
    name, dimension: DIMENSION, metric: "cosine",
    spec: { serverless: { cloud: "aws", region: "us-east-1" } },
    suppressConflicts: true, waitUntilReady: true,
  });
  const info = await pc.describeIndex(name);
  if (info.dimension !== DIMENSION) throw new Error(`Pinecone index dimension ${info.dimension}; ${DIMENSION} venum. PINECONE_INDEX-ku pudhu peyar kudunga.`);
  return pc.index({ name });
}
export function getIndex() {
  ready ??= setup().catch((e) => { ready = undefined; throw e; });
  return ready;
}
