"use client";

import { useEffect, useRef, useState } from "react";

type Msg = { role: "user" | "assistant"; content: string };

// minimal markdown renderer: **bold**, *italic*, `code`, line breaks
function renderMd(text: string) {
  const esc = text
    .replace(/&/g, "&amp;").replace(/</g, "&lt;").replace(/>/g, "&gt;");
  const html = esc
    .replace(/\*\*([^*]+)\*\*/g, "<strong>$1</strong>")
    .replace(/(^|\s)\*([^*\n]+)\*(?=\s|$|[.,;:)])/g, "$1<em>$2</em>")
    .replace(/`([^`]+)`/g, '<code style="background:#1a221c;padding:1px 5px;border-radius:4px;font-size:12px">$1</code>')
    .replace(/\n/g, "<br/>");
  return <span dangerouslySetInnerHTML={{ __html: html }} />;
}

const SUGGESTIONS = [
  "Which districts have the lowest literacy in KP and what does that imply?",
  "Summarise who governs each region as of December 2026, with sources.",
  "Where is population growth highest since 1998 and what services will that hit first?",
  "What are the biggest infrastructure gaps near Swat and what would fixing them cost?",
];

export default function AnalystTab() {
  const [messages, setMessages] = useState<Msg[]>([
    {
      role: "assistant",
      content:
        "I am the CIVITAS Intelligence Analyst. I answer only from the verified dataset behind this platform — census 2023, ECP election results, verified infrastructure landmarks, budgets and the research registers. Every answer cites its sources and separates fact from inference. Ask me anything about the region.",
    },
  ]);
  const [input, setInput] = useState("");
  const [busy, setBusy] = useState(false);
  const boxRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    boxRef.current?.scrollTo({ top: boxRef.current.scrollHeight, behavior: "smooth" });
  }, [messages, busy]);

  const send = async (text?: string) => {
    const content = (text ?? input).trim();
    if (!content || busy) return;
    setInput("");
    const next = [...messages, { role: "user" as const, content }];
    setMessages(next);
    setBusy(true);
    try {
      const res = await fetch("/api/assistant", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          messages: next.filter((m) => m.content.length < 4000).slice(-8).map((m) => ({ role: m.role, content: m.content })),
        }),
      });
      const data = await res.json();
      setMessages((prev) => [...prev, { role: "assistant", content: data.reply ?? data.error ?? "No response." }]);
    } catch (e) {
      setMessages((prev) => [...prev, { role: "assistant", content: `Connection error: ${e instanceof Error ? e.message : "unknown"}` }]);
    } finally {
      setBusy(false);
    }
  };

  return (
    <div className="grid lg:grid-cols-[1fr_300px] gap-4">
      <div className="border border-[#26302a] bg-[#121814] rounded-xl overflow-hidden flex flex-col" style={{ height: 620 }}>
        <div ref={boxRef} className="flex-1 overflow-y-auto scroll-slim p-4 space-y-4">
          {messages.map((m, i) => (
            <div key={i} className={`flex ${m.role === "user" ? "justify-end" : "justify-start"}`}>
              <div
                className={`max-w-[85%] px-4 py-2.5 rounded-xl text-[13px] leading-relaxed ${
                  m.role === "user" ? "bg-[#1e2a21] text-[#edf2ec]" : "bg-[#0a0e0b] border border-[#26302a] text-[#c3cdc2]"
                }`}
              >
                {m.role === "user" ? m.content : renderMd(m.content)}
              </div>
            </div>
          ))}
          {busy && (
            <div className="flex justify-start">
              <div className="px-4 py-2.5 rounded-xl bg-[#0a0e0b] border border-[#26302a] font-data text-[12px] text-[#d6ad58] animate-pulse">
                analysing dataset…
              </div>
            </div>
          )}
        </div>
        <div className="border-t border-[#26302a] p-3 flex gap-2">
          <input
            value={input}
            onChange={(e) => setInput(e.target.value)}
            onKeyDown={(e) => e.key === "Enter" && send()}
            placeholder="ask about districts, elections, budgets, risks…"
            className="flex-1 px-3.5 py-2.5 rounded-lg bg-[#0a0e0b] border border-[#26302a] text-[13px] focus:outline-none focus:border-[#d6ad58]"
            aria-label="Message the intelligence analyst"
          />
          <button onClick={() => send()} disabled={busy || !input.trim()}
            className="px-4 py-2.5 rounded-lg bg-[#d6ad58] text-[#10160f] text-[13px] font-semibold disabled:opacity-40 hover:bg-[#e0be73]">
            Send
          </button>
        </div>
      </div>

      <aside className="space-y-3">
        <div className="border border-[#26302a] bg-[#121814] rounded-xl p-4">
          <div className="font-display text-lg mb-2">Try asking</div>
          <div className="space-y-2">
            {SUGGESTIONS.map((s) => (
              <button key={s} onClick={() => send(s)} disabled={busy}
                className="w-full text-left text-[11.5px] text-[#9aa69b] border border-[#26302a] rounded-lg px-3 py-2 hover:border-[#d6ad58] hover:text-[#edf2ec] transition-colors">
                {s}
              </button>
            ))}
          </div>
        </div>
        <div className="border border-[#26302a] bg-[#0a0e0b] rounded-xl p-4 text-[11px] text-[#7d8a7f] leading-relaxed">
          <b className="text-[#edf2ec]">Grounding &amp; limits.</b> The analyst is restricted to the platform dataset plus
          general context, must cite sources, and must label estimates. It cannot publish accusations, approve spending,
          or invent statistics — and it will say so if asked.
        </div>
      </aside>
    </div>
  );
}
