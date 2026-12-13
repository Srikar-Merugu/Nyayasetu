"use client";

import { useEffect, useState } from "react";
import { BrainCircuit, Send, ExternalLink, ShieldCheck, Sparkles } from "lucide-react";
import { FormattedLegalText } from "@/components/app/FormattedLegalText";

interface Citation {
  type: string;
  title: string;
  reference: string;
  sourceUrl?: string | null;
}

interface ChatMessage {
  id: string;
  role: string;
  content: string;
  citationsJson?: string | null;
}

const suggestedPrompts = [
  "Explain Article 21 in simple English.",
  "Compare BNS Section 103 vs IPC Section 302.",
  "Explain Absolute Liability in M.C. Mehta v. Union of India.",
  "Why is a minor's agreement void ab initio under Mohori Bibee?",
];

export default function AiProfessorPage() {
  const [messages, setMessages] = useState<ChatMessage[]>([]);
  const [sessionId, setSessionId] = useState<string | undefined>(undefined);
  const [input, setInput] = useState("");
  const [loading, setLoading] = useState(false);
  const [modeLabel, setModeLabel] = useState<string>("RAG-Grounded Legal Tutor");

  useEffect(() => {
    fetch("/api/ai-professor")
      .then((r) => r.json())
      .then((d) => {
        if (d.sessions?.[0]) {
          setSessionId(d.sessions[0].id);
          setMessages(d.sessions[0].messages || []);
        }
      })
      .catch(() => {});
  }, []);

  async function askQuestion(qText?: string) {
    const query = (qText ?? input).trim();
    if (!query || loading) return;

    setInput("");
    setLoading(true);
    const tempUser: ChatMessage = {
      id: `temp-${Date.now()}`,
      role: "user",
      content: query,
    };
    setMessages((prev) => [...prev, tempUser]);

    try {
      const res = await fetch("/api/ai-professor", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ question: query, sessionId }),
      });
      const data = await res.json();
      if (res.ok && data.message) {
        setSessionId(data.sessionId);
        setModeLabel(
          data.mode === "LIVE_LLM"
            ? "Live LLM + Verified Legal RAG"
            : "Verified Legal RAG Engine"
        );
        setMessages((prev) => [...prev, data.message]);
      }
    } finally {
      setLoading(false);
    }
  }

  return (
    <div className="mx-auto flex max-w-5xl flex-col space-y-6">
      <div className="flex flex-wrap items-end justify-between gap-4 border-b border-[#E2DFD7] pb-5">
        <div>
          <div className="flex items-center gap-2 text-xs font-semibold uppercase tracking-widest text-[#8C6D3F]">
            <BrainCircuit className="h-4 w-4" /> Module Three &bull; {modeLabel}
          </div>
          <h1 className="mt-1 font-serif text-3xl font-bold text-[#0B192C]">
            AI Law Professor
          </h1>
          <p className="mt-1 text-sm text-[#6B7280]">
            Ask any Indian law question. Responses cite verified statutes and
            judgments without fabricating authorities.
          </p>
        </div>

        <button
          type="button"
          onClick={() => {
            setSessionId(undefined);
            setMessages([]);
          }}
          className="border border-[#D8D2C5] bg-white px-3.5 py-2 text-xs font-semibold text-[#0B192C] hover:bg-[#F3F0E8]"
        >
          New Study Session
        </button>
      </div>

      {/* Suggested Prompts */}
      <div className="flex flex-wrap gap-2">
        {suggestedPrompts.map((p) => (
          <button
            key={p}
            type="button"
            onClick={() => askQuestion(p)}
            className="border border-[#D8D2C5] bg-white px-3 py-1.5 text-xs font-medium text-[#0B192C] hover:border-[#0B192C] hover:bg-[#F3F0E8]"
          >
            <Sparkles className="mr-1 inline h-3 w-3 text-[#8C6D3F]" />
            {p}
          </button>
        ))}
      </div>

      {/* Conversation Area */}
      <div className="min-h-[420px] space-y-4 border border-[#D8D2C5] bg-white p-6">
        {messages.length === 0 ? (
          <div className="flex h-72 flex-col items-center justify-center text-center">
            <ShieldCheck className="h-10 w-10 text-[#9A7B4F]" />
            <h2 className="mt-3 font-serif text-xl font-bold text-[#0B192C]">
              Ready for Your Legal Question
            </h2>
            <p className="mt-1 max-w-md text-sm text-[#6B7280]">
              Try one of the prompts above or ask about Constitutional Articles,
              Law of Torts, Contract Act, or BNS/IPC comparisons.
            </p>
          </div>
        ) : (
          messages.map((msg) => {
            let citations: Citation[] = [];
            if (msg.citationsJson) {
              try {
                citations = JSON.parse(msg.citationsJson);
              } catch {
                citations = [];
              }
            }
            const isUser = msg.role === "user";
            return (
              <div
                key={msg.id}
                className={`border p-4 ${
                  isUser
                    ? "ml-auto max-w-2xl border-[#0B192C] bg-[#0B192C] text-white"
                    : "border-[#E2DFD7] bg-[#FAF9F6] text-[#111827]"
                }`}
              >
                <p className="mb-1.5 text-[10px] font-semibold uppercase tracking-wider opacity-75">
                  {isUser ? "You" : "AI Law Professor"}
                </p>
                {isUser ? (
                  <p className="text-sm leading-relaxed">{msg.content}</p>
                ) : (
                  <FormattedLegalText content={msg.content} />
                )}

                {citations.length > 0 && (
                  <div className="mt-4 border-t border-[#E2DFD7] pt-3">
                    <p className="text-[11px] font-semibold uppercase tracking-wider text-[#8C6D3F]">
                      Verified Sources Retrieved
                    </p>
                    <div className="mt-2 grid gap-2 sm:grid-cols-2">
                      {citations.map((c, idx) => (
                        <div
                          key={idx}
                          className="border border-[#D8D2C5] bg-white p-2.5 text-xs"
                        >
                          <p className="font-semibold text-[#0B192C]">{c.title}</p>
                          <p className="text-[#6B7280]">{c.reference}</p>
                          {c.sourceUrl && (
                            <a
                              href={c.sourceUrl}
                              target="_blank"
                              rel="noreferrer"
                              className="mt-1 inline-flex items-center gap-1 text-[11px] font-medium text-[#8C6D3F] hover:underline"
                            >
                              Official Source <ExternalLink className="h-3 w-3" />
                            </a>
                          )}
                        </div>
                      ))}
                    </div>
                  </div>
                )}
              </div>
            );
          })
        )}

        {loading && (
          <div className="border border-[#E2DFD7] bg-[#FAF9F6] p-4 text-xs text-[#6B7280]">
            Retrieving verified statutes &amp; judgments and preparing structured explanation...
          </div>
        )}
      </div>

      {/* Input Form */}
      <form
        onSubmit={(e) => {
          e.preventDefault();
          askQuestion();
        }}
        className="flex gap-3"
      >
        <input
          type="text"
          value={input}
          onChange={(e) => setInput(e.target.value)}
          placeholder="Ask about Article 21, BNS Section 103, Injuria Sine Damno, Kesavananda Bharati..."
          className="flex-1 border border-[#D8D2C5] bg-white px-4 py-3 text-sm focus:border-[#0B192C] focus:outline-none"
        />
        <button
          disabled={loading}
          type="submit"
          className="inline-flex items-center gap-2 bg-[#0B192C] px-6 py-3 text-sm font-semibold text-white hover:bg-[#132844] disabled:opacity-50"
        >
          <Send className="h-4 w-4" /> Ask
        </button>
      </form>
    </div>
  );
}
