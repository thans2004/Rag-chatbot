import { useEffect, useState } from "react";

const API = (import.meta.env.VITE_API_URL || "http://localhost:5000").replace(/\/$/, "");

async function api(path, options) {
  let res;
  try { res = await fetch(API + path, options); }
  catch { throw new Error("Backend  not connected.check your code "); }
  const data = await res.json().catch(() => ({}));
  if (!res.ok) throw new Error(data.error || `Error ${res.status}`);
  return data;
}

function saved() {
  try { return JSON.parse(localStorage.getItem("docs")) || []; } catch { return []; }
}

export default function App() {
  const [docs, setDocs] = useState(saved);
  const [messages, setMessages] = useState([]);
  const [question, setQuestion] = useState("");
  const [busy, setBusy] = useState("");
  const [error, setError] = useState("");

  useEffect(() => localStorage.setItem("docs", JSON.stringify(docs)), [docs]);

  async function run(label, task) {
    setBusy(label); setError("");
    try { await task(); } catch (e) { setError(e.message); }
    setBusy("");
  }

  function addFile(e) {
    const file = e.target.files[0];
    e.target.value = "";
    if (!file) return;
    run("Document Added...", async () => {
      const body = new FormData();
      body.append("file", file);
      const doc = await api("/api/upload", { method: "POST", body });
      setDocs((d) => [...d, doc]);
    });
  }

  const remove = (doc) => run("Delete ...", async () => {
    await api(`/api/documents/${doc.id}?chunks=${doc.chunks}`, { method: "DELETE" });
    setDocs((d) => d.filter((x) => x.id !== doc.id));
  });

  function ask(e) {
    e.preventDefault();
    const q = question.trim();
    if (!q || busy) return;
    run("Analyzing...", async () => {
      const data = await api("/api/chat", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ question: q, docIds: docs.map((d) => d.id) }),
      });
      setMessages((m) => [...m, { q, ...data }]);
      setQuestion("");
    });
  }

  return (
    <div className="min-h-screen bg-slate-50 text-slate-900 md:flex">
      <aside className="bg-[#021C52] text-teal-50 p-5 md:w-72 md:shrink-0">
        <h1 className="text-xl font-semibold mb-5"> 
          Ask your documents</h1>
        <label className="block cursor-pointer rounded border border-dashed border-teal-400 p-6 text-center focus-within:ring-2">
          Upload PDF, DOCX or TXT
          <input type="file" accept=".pdf,.docx,.txt" className="sr-only" onChange={addFile} disabled={!!busy} />
        </label>
        <ul className="mt-4 space-y-2">
          {docs.map((d) => (
            <li key={d.id} className="flex justify-between gap-2 text-sm">
              <span className="break-all">{d.name}</span>
              <button onClick={() => remove(d)} disabled={!!busy} className="shrink-0 self-start rounded bg-red-600 px-3 py-1 text-xs text-white hover:bg-red-700 disabled:opacity-40">Delete</button>
            </li>
          ))}
        </ul>
      </aside>
      <main className="flex flex-1 flex-col  p-5 max-w-4xl mx-auto">
        <div className="flex-1 space-y-6 pb-4">
          {!messages.length && <p className="text-slate-60 text-xl italic font-normal  ">{docs.length ? "Ask Your Question" : " Upload Document "}</p>}
          {messages.map((m, i) => (
            <article key={i}>
              <p className="ml-auto w-fit rounded-lg bg-teal-800 px-4 py-2 text-white">{m.q}</p>
              <p className="mt-3 whitespace-pre-wrap leading-relaxed">{m.answer}</p>
              {m.sources.map((s) => (
                <details key={s.n} className="mt-2 text-sm">
                  <summary className="cursor-pointer w-fit bg-yellow-200 px-2">[{s.n}] {s.name}, part {s.part}</summary>
                  <p className="mt-1 text-slate-600">{s.text}</p>
                </details>
              ))}
            </article>
          ))}
        </div>
        {busy && <p role="status" className="mb-2 text-teal-800">{busy}</p>}
        {error && <p role="alert" className="mb-2 rounded bg-red-100 p-3 text-red-800 break-words">{error}</p>}
        <form onSubmit={ask} className="sticky bottom-0 flex gap-2 bg-slate-50 py-2">
          <input value={question} onChange={(e) => setQuestion(e.target.value)} maxLength={2000} aria-label="Question" placeholder="type Question" className="min-w-0 flex-1 rounded border border-slate-3000 bg-white px-3 py-2" />
          <button disabled={!!busy || !docs.length} className="rounded bg-[#021C52] hover:bg-[#111428] px-5 py-2 text-white disabled:opacity-40 hover:text-[#06893F]">Ask</button>
        </form>
      </main>
    </div>
  );
}
