"use client";
import { useEffect, useRef, useState } from "react";
import ReactMarkdown from "react-markdown";

type Msg = { role: "user" | "assistant"; content: string };

const STARTERS = [
  "Tell me about yourself",
  "Why should we hire you?",
  "What are your strengths and weaknesses?",
  "Walk me through your latest project",
];

export default function Chat() {
  const [messages, setMessages] = useState<Msg[]>([]);
  const [input, setInput] = useState("");
  const [busy, setBusy] = useState(false);
  const endRef = useRef<HTMLDivElement>(null);

  useEffect(() => { endRef.current?.scrollIntoView({ behavior: "smooth" }); }, [messages]);

  async function send(text: string) {
    const q = text.trim();
    if (!q || busy) return;
    const next: Msg[] = [...messages, { role: "user", content: q }];
    setMessages([...next, { role: "assistant", content: "" }]);
    setInput("");
    setBusy(true);
    try {
      const res = await fetch("/api/chat", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ messages: next }),
      });
      if (!res.ok || !res.body) throw new Error(await res.text());
      const reader = res.body.getReader();
      const dec = new TextDecoder();
      let acc = "";
      for (;;) {
        const { done, value } = await reader.read();
        if (done) break;
        acc += dec.decode(value, { stream: true });
        setMessages((m) => [...m.slice(0, -1), { role: "assistant", content: acc }]);
      }
    } catch (e: any) {
      setMessages((m) => [...m.slice(0, -1), { role: "assistant", content: `Something went wrong: ${e.message || "request failed"}. Please try again.` }]);
    } finally { setBusy(false); }
  }

  function exportChat() {
    const md = "# Chat with Sarvesh's AI assistant\n\n" +
      messages.map((m) => `**${m.role === "user" ? "You" : "Assistant"}:**\n${m.content}\n`).join("\n");
    const url = URL.createObjectURL(new Blob([md], { type: "text/markdown" }));
    const a = Object.assign(document.createElement("a"), { href: url, download: "chat-with-sarvesh.md" });
    a.click();
    URL.revokeObjectURL(url);
  }

  return (
    <section className="win" aria-label="Chat with Sarvesh's AI assistant">
      <header className="bar">
        <span className="dots" aria-hidden><i /><i /><i /></span>
        <span className="title">Ask Sarvesh</span>
        <button onClick={exportChat} disabled={!messages.length}>Export chat</button>
      </header>
      <div className="log" role="log" aria-live="polite">
        {!messages.length && (
          <div className="empty">
            <p>I answer from Sarvesh&apos;s resume and project notes. If I don&apos;t know something, I&apos;ll say so.</p>
            <div className="chips">
              {STARTERS.map((s) => <button key={s} onClick={() => send(s)}>{s}</button>)}
            </div>
          </div>
        )}
        {messages.map((m, i) => (
          <div key={i} className={`msg ${m.role}`}>
            {m.role === "assistant" ? <ReactMarkdown>{m.content || "…"}</ReactMarkdown> : m.content}
          </div>
        ))}
        <div ref={endRef} />
      </div>
      <form className="composer" onSubmit={(e) => { e.preventDefault(); send(input); }}>
        <input value={input} onChange={(e) => setInput(e.target.value)} maxLength={1000}
               placeholder="Ask about projects, skills, experience…" aria-label="Your question" />
        <button type="submit" disabled={busy || !input.trim()}>Send</button>
      </form>
    </section>
  );
}
