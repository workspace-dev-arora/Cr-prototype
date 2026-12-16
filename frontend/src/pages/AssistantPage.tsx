import { useState, type FormEvent } from "react";
import type { AssistantMessage, DashboardSummary, Language, PersonaProfile } from "../types/api";
import { generateAssistantReply } from "../utils/financeEngine";

interface AssistantPageProps {
  persona: PersonaProfile;
  summary: DashboardSummary;
  language: Language;
}

const PROMPT_CHIPS: Record<Language, string[]> = {
  hi: [
    "Meri income agle hafte kam hogi kya?",
    "Bike breakdown ho jaye toh kya karu?",
    "Safety runway kaise badhaun?",
  ],
  en: [
    "Will my income dip next week?",
    "What if my bike breaks down for 3 days?",
    "How can I grow my Safety Runway?",
  ],
};

export function AssistantPage({ persona, summary, language }: AssistantPageProps) {
  const isHi = language === "hi";
  const [llmOffline, setLlmOffline] = useState(false);
  const [question, setQuestion] = useState("");
  const [messages, setMessages] = useState<AssistantMessage[]>(() => [
    generateAssistantReply({
      question: isHi ? "Meri safety runway status?" : "What is my safety runway status?",
      language,
      persona,
      summary,
      llmOffline: false,
    }),
  ]);

  function askQuestion(text: string) {
    const trimmed = text.trim();
    if (!trimmed) return;
    const userMsg: AssistantMessage = {
      id: `user_${Date.now()}`,
      sender: "user",
      text: trimmed,
      language,
    };
    const reply = generateAssistantReply({
      question: trimmed,
      language,
      persona,
      summary,
      llmOffline,
    });
    setMessages((prev) => [...prev, userMsg, reply]);
    setQuestion("");
  }

  function handleSubmit(e: FormEvent) {
    e.preventDefault();
    askQuestion(question);
  }

  return (
    <div className="space-y-4">
      <section className="rounded-2xl border border-[var(--border-subtle)] bg-[var(--bg-card)] p-5 shadow-[0_8px_24px_-18px_rgba(27,34,30,0.2)]">
        <div className="flex flex-wrap items-center justify-between gap-2">
          <div>
            <p className="type-eyebrow text-[var(--accent-forest)]">
              {isHi ? "द्विभाषी AI सहायक (<= 120 शब्द)" : "Multilingual Assistant (<= 120 Words)"}
            </p>
            <h2 className="type-section-title mt-1">
              {isHi ? "SHIFTGUARD सहायक से पूछें" : "Ask SHIFTGUARD Sahayak"}
            </h2>
          </div>

          <button
            type="button"
            onClick={() => setLlmOffline((v) => !v)}
            className={`rounded-full border px-3 py-1 text-[11px] font-semibold transition-colors ${
              llmOffline
                ? "border-[var(--accent-ochre)] bg-[var(--accent-ochre-soft)] text-[var(--accent-ochre)]"
                : "border-[var(--border-subtle)] bg-[var(--bg-subtle)] text-[var(--ink-secondary)]"
            }`}
          >
            {llmOffline
              ? isHi
                ? "LLM: ऑफ़लाइन फ़ॉलबैक सक्रिय"
                : "LLM: Offline Fallback Active"
              : isHi
                ? "LLM ऑफ़लाइन फ़ॉलबैक टेस्ट करें"
                : "Test LLM Offline Fallback"}
          </button>
        </div>

        {/* Prompt Suggestions */}
        <div className="mt-3 flex flex-wrap gap-2">
          {PROMPT_CHIPS[language].map((chip) => (
            <button
              key={chip}
              type="button"
              onClick={() => askQuestion(chip)}
              className="rounded-full border border-[var(--border-strong)] bg-[var(--bg-canvas)] px-3 py-1.5 text-xs font-semibold text-[var(--ink-primary)] hover:bg-[var(--bg-subtle)]"
            >
              {chip}
            </button>
          ))}
        </div>

        {/* Message Stream */}
        <div className="mt-4 space-y-3">
          {messages.map((msg) => (
            <div
              key={msg.id}
              className={`rounded-2xl p-3.5 ${
                msg.sender === "user"
                  ? "ml-auto max-w-[85%] bg-[var(--accent-forest)] text-[#FCF9F2]"
                  : "mr-auto max-w-[95%] border border-[var(--border-subtle)] bg-[var(--bg-canvas)] text-[var(--ink-primary)]"
              }`}
            >
              <p className="text-sm leading-relaxed">{msg.text}</p>
              {msg.sender === "assistant" ? (
                <div className="mt-2 space-y-1 border-t border-[var(--border-subtle)] pt-2 text-[11px] text-[var(--ink-muted)]">
                  <div className="flex flex-wrap items-center gap-2">
                    <span className="num-tabular font-semibold">
                      {msg.word_count ?? 0}/120 {isHi ? "शब्द" : "words"}
                    </span>
                    <span>•</span>
                    <span>
                      {msg.used_fallback
                        ? isHi
                          ? "डिटरमिनिस्टिक ऑफ़लाइन टेम्पलेट"
                          : "Deterministic Offline Template"
                        : isHi
                          ? "PII-मुक्त संरचित संदर्भ"
                          : "PII-Redacted Structured Context"}
                    </span>
                  </div>
                  {msg.disclaimer ? <p>{msg.disclaimer}</p> : null}
                </div>
              ) : null}
            </div>
          ))}
        </div>

        {/* Input Form */}
        <form onSubmit={handleSubmit} className="mt-4 flex gap-2">
          <label htmlFor="asst-input" className="sr-only">
            {isHi ? "अपना प्रश्न लिखें" : "Type your question"}
          </label>
          <input
            id="asst-input"
            type="text"
            value={question}
            onChange={(e) => setQuestion(e.target.value)}
            placeholder={
              isHi
                ? "अपना सवाल हिंदी या हिंग्लिश में लिखें…"
                : "Ask about your forecast, runway, or repair impact…"
            }
            className="flex-1 rounded-xl border border-[var(--border-strong)] bg-[var(--bg-canvas)] px-3.5 py-2.5 text-sm text-[var(--ink-primary)]"
          />
          <button
            type="submit"
            className="rounded-xl bg-[var(--accent-forest)] px-4 py-2.5 text-sm font-bold text-[#FCF9F2] hover:bg-[var(--accent-forest-hover)]"
          >
            {isHi ? "पूछें" : "Ask"}
          </button>
        </form>
      </section>
    </div>
  );
}
