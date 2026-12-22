import mammoth from "mammoth";
import { extractText as pdfText, getDocumentProxy } from "unpdf";

export async function extractText(buffer, name) {
  const ext = name.split(".").pop().toLowerCase();
  if (!["pdf", "docx", "txt"].includes(ext)) throw Object.assign(new Error("PDF, DOCX, TXT mattum thaan."), { status: 400 });
  try {
    if (ext === "txt") return buffer.toString("utf8");
    if (ext === "docx") return (await mammoth.extractRawText({ buffer })).value;
    const pdf = await getDocumentProxy(new Uint8Array(buffer));
    return (await pdfText(pdf, { mergePages: true })).text;
  } catch {
    throw Object.assign(new Error("File-a padikka mudiyala. Corrupt / password file-a check pannunga."), { status: 400 });
  }
}

export function chunkText(text, size = 1200, overlap = 200) {
  const clean = text.replace(/\0/g, "").replace(/\s+/g, " ").trim();
  const chunks = [];
  for (let start = 0; start < clean.length; ) {
    let end = Math.min(start + size, clean.length);
    if (end < clean.length) {
      const space = clean.lastIndexOf(" ", end);
      if (space > start + size / 2) end = space;
    }
    chunks.push(clean.slice(start, end));
    if (end === clean.length) break;
    start = end - overlap;
  }
  return chunks;
}
