"use client";

import { useEffect, useRef, useState } from "react";
import {
  BrainCircuit,
  Send,
  ExternalLink,
  ShieldCheck,
  Sparkles,
} from "lucide-react";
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
  "What is law?",
  "Compare BNS Section 103 vs IPC Section 302.",
  "Explain Absolute Liability in M.C. Mehta v. Union of India.",
  "Why is a minor's agreement void ab initio under Mohori Bibee?",
];

export default function AiProfessorPage() {
  const [messages, setMessages] = useState<ChatMessage[]>([]);
  const [sessionId, setSessionId] = useState<string | undefined>(undefined);
  const [input, setInput] = useState("");
  const [loading, setLoading] = useState(false);
  const [typingText, setTypingText] = useState<string | null>(null);
  const [typingCitations, setTypingCitations] = useState<string | null>(null);
  const [modeLabel, setModeLabel] = useState<string>("Verified Legal RAG Engine");
  const bottomRef = useRef<HTMLDivElement>(null);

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

  useEffect(() => {
    bottomRef.current?.scrollIntoView({ behavior: "smooth" });
  }, [messages, typingText, loading]);

  function animateResponse(fullText: string, citationsJson: string | null, finalMsg: ChatMessage) {
    let index = 0;
    const step = Math.max(8, Math.ceil(fullText.length / 65));
    setTypingText("");
    setTypingCitations(citationsJson);

    const timer = setInterval(() => {
      index += step;
      if (index >= fullText.length) {
        clearInterval(timer);
        setTypingText(null);
        setTypingCitations(null);
        setMessages((prev) => [...prev, finalMsg]);
      } else {
        setTypingText(fullText.slice(0, index));
      }
    }, 18);
  }

  async function askQuestion(qText?: string) {
    const query = (qText ?? input).trim();
    if (!query || loading || typingText !== null) return;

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
      setLoading(false);
      if (res.ok && data.message) {
        setSessionId(data.sessionId);
        setModeLabel(
          data.mode === "LIVE_LLM"
            ? "Live LLM + Verified Legal RAG"
            : "Verified Legal RAG Engine"
        );
        animateResponse(
          data.message.content,
          data.message.citationsJson || null,
          data.message
        );
      }
    } catch {
      setLoading(false);
    }
  }

  return (
    <div className="mx-auto flex max-w-5xl flex-col space-y-5">
      <div className="flex flex-wrap items-end justify-between gap-4 border-b border-slate-200 pb-5">
        <div>
          <div className="flex items-center gap-2 text-xs font-semibold uppercase tracking-widest text-blue-600">
            <BrainCircuit className="h-4 w-4" /> Module Three &bull; {modeLabel}
          </div>
          <h1 className="mt-1 text-3xl font-bold tracking-tight text-slate-900">
            AI Law Professor
          </h1>
          <p className="mt-1 text-sm text-slate-500">
            Ask any Indian law question. Responses cite verified statutes and
            judgments with zero fabricated authorities.
          </p>
        </div>

        <button
          type="button"
          onClick={() => {
            setSessionId(undefined);
            setMessages([]);
            setTypingText(null);
          }}
          className="rounded-lg border border-slate-300 bg-white px-4 py-2 text-xs font-semibold text-slate-700 hover:bg-slate-50"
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
            className="rounded-full border border-blue-200 bg-blue-50/70 px-3.5 py-1.5 text-xs font-medium text-blue-800 transition-colors hover:bg-blue-100"
          >
            <Sparkles className="mr-1 inline h-3 w-3 text-blue-600" />
            {p}
          </button>
        ))}
      </div>

      {/* Conversation Area */}
      <div className="min-h-[420px] space-y-4 rounded-xl border border-slate-200 bg-white p-6 shadow-xs">
        {messages.length === 0 && !loading && typingText === null ? (
          <div className="flex h-72 flex-col items-center justify-center text-center">
            <div className="flex h-12 w-12 items-center justify-center rounded-full bg-blue-50 text-blue-600">
              <ShieldCheck className="h-6 w-6" />
            </div>
            <h2 className="mt-3 text-xl font-bold text-slate-900">
              Ready for Your Legal Question
            </h2>
            <p className="mt-1 max-w-md text-sm text-slate-500">
              Click a prompt above or ask about Constitutional Articles, Law of
              Torts, Contract Act, or BNS/IPC comparisons.
            </p>
          </div>
        ) : (
          <>
            {messages.map((msg) => {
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
                  className={`rounded-xl p-4 ${
                    isUser
                      ? "ml-auto max-w-2xl bg-blue-600 text-white"
                      : "border border-slate-200 bg-slate-50 text-slate-900"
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
                    <div className="mt-4 border-t border-slate-200 pt-3">
                      <p className="text-[11px] font-semibold uppercase tracking-wider text-blue-700">
                        Verified Sources Retrieved
                      </p>
                      <div className="mt-2 grid gap-2 sm:grid-cols-2">
                        {citations.map((c, idx) => (
                          <div
                            key={idx}
                            className="rounded-lg border border-slate-200 bg-white p-2.5 text-xs"
                          >
                            <p className="font-semibold text-slate-900">{c.title}</p>
                            <p className="text-slate-500">{c.reference}</p>
                            {c.sourceUrl && (
                              <a
                                href={c.sourceUrl}
                                target="_blank"
                                rel="noreferrer"
                                className="mt-1 inline-flex items-center gap-1 text-[11px] font-medium text-blue-600 hover:underline"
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
            })}

            {loading && (
              <div className="flex items-center gap-3 rounded-xl border border-blue-100 bg-blue-50/60 p-4 text-xs font-medium text-blue-800">
                <div className="flex items-center gap-1">
                  <span className="h-2 w-2 animate-bounce rounded-full bg-blue-600 [animation-delay:-0.3s]" />
                  <span className="h-2 w-2 animate-bounce rounded-full bg-blue-600 [animation-delay:-0.15s]" />
                  <span className="h-2 w-2 animate-bounce rounded-full bg-blue-600" />
                </div>
                <span>AI Law Professor is retrieving verified statutes &amp; typing...</span>
              </div>
            )}

            {typingText !== null && (
              <div className="rounded-xl border border-slate-200 bg-slate-50 p-4 text-slate-900">
                <p className="mb-1.5 text-[10px] font-semibold uppercase tracking-wider text-blue-600">
                  AI Law Professor (Typing...)
                </p>
                <FormattedLegalText content={typingText} />
                {typingCitations && <span className="sr-only">Citations ready</span>}
              </div>
            )}
          </>
        )}
        <div ref={bottomRef} />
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
          placeholder="Ask about Article 21, What is Law, BNS Section 103, Injuria Sine Damno..."
          className="flex-1 rounded-lg border border-slate-300 bg-white px-4 py-3 text-sm focus:border-blue-600 focus:outline-none"
        />
        <button
          disabled={loading || typingText !== null}
          type="submit"
          className="inline-flex items-center gap-2 rounded-lg bg-blue-600 px-6 py-3 text-sm font-semibold text-white shadow-xs hover:bg-blue-700 disabled:opacity-50"
        >
          <Send className="h-4 w-4" /> Ask
        </button>
      </form>
    </div>
  );
}
