const BASE = "https://generativelanguage.googleapis.com/v1beta/models";
export const DIMENSION = 768;

async function call(model, method, body) {
  for (let attempt = 0; ; attempt++) {
    const res = await fetch(`${BASE}/${model}:${method}`, {
      method: "POST",
      headers: { "Content-Type": "application/json", "x-goog-api-key": process.env.GEMINI_API_KEY },
      body: JSON.stringify(body),
      signal: AbortSignal.timeout(60000),
    });
    const data = await res.json().catch(() => ({}));
    if (res.ok) return data;
    if ([429, 500, 503].includes(res.status) && attempt < 4) {
      await new Promise((r) => setTimeout(r, 3000 * 2 ** attempt));
      continue;
    }
    throw Object.assign(new Error(`Gemini ${res.status}: ${data.error?.message || "request failed"}`), { status: 502 });
  }
}

export async function embed(texts) {
  const model = process.env.EMBEDDING_MODEL || "gemini-embedding-2";
  const out = [];
  for (let i = 0; i < texts.length; i += 20) {
    const requests = texts.slice(i, i + 20).map((text) => ({ model: `models/${model}`, content: { parts: [{ text }] }, outputDimensionality: DIMENSION }));
    const data = await call(model, "batchEmbedContents", { requests });
    out.push(...data.embeddings.map((e) => e.values));
  }
  return out;
}

export async function generate(system, prompt) {
  const data = await call(process.env.CHAT_MODEL || "gemini-3.5-flash-lite", "generateContent", {
    systemInstruction: { parts: [{ text: system }] },
    contents: [{ role: "user", parts: [{ text: prompt }] }],
  });
  const text = data.candidates?.[0]?.content?.parts?.filter((p) => !p.thought).map((p) => p.text || "").join("");
  return text || "Gemini answer kudukkala. Question-a maathi kelunga.";
}
