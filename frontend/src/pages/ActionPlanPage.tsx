import { useState } from "react";
import type { DashboardSummary, Language } from "../types/api";
import { formatINR } from "../utils/financeEngine";

interface ActionPlanPageProps {
  summary: DashboardSummary;
  language: Language;
  onAddToSavings: (amountPaise: number) => void;
}

export function ActionPlanPage({ summary, language, onAddToSavings }: ActionPlanPageProps) {
  const isHi = language === "hi";
  const [dismissedIds, setDismissedIds] = useState<string[]>([]);
  const [statusMessage, setStatusMessage] = useState<string>("");

  const visibleRecs = summary.recommendations.filter((r) => !dismissedIds.includes(r.id));

  function handleSaveAction(amountPaise: number) {
    onAddToSavings(amountPaise);
    setStatusMessage(
      isHi
        ? `सेफ्टी पॉट में ${formatINR(amountPaise)} जोड़े गए — आपका रनवे तुरंत अपडेट हो गया।`
        : `Added ${formatINR(amountPaise)} to Safety Pot — your Safety Runway updated immediately.`,
    );
  }

  return (
    <div className="space-y-4">
      <section className="rounded-2xl border border-[var(--border-subtle)] bg-[var(--bg-card)] p-5 shadow-[0_8px_24px_-18px_rgba(27,34,30,0.2)]">
        <p className="type-eyebrow text-[var(--accent-forest)]">
          {isHi ? "बचत-प्रथम एक्शन प्लान" : "Savings-First Action Plan"}
        </p>
        <h2 className="type-section-title mt-1">
          {isHi ? "आपके डेटा पर आधारित अगला कदम" : "Ranked Next Steps for Your Buffer"}
        </h2>
        <p className="type-caption mt-1 text-[var(--ink-secondary)]">
          {isHi
            ? "नियम: जब आपकी बचत कमी पूरी कर सकती है, तब क्रेडिट पहले नहीं दिखाया जाता।"
            : "Rule: Credit is never suggested first when your savings buffer covers the gap."}
        </p>

        {statusMessage ? (
          <div
            role="status"
            aria-live="polite"
            className="mt-3 rounded-xl border border-[var(--accent-sage)]/30 bg-[var(--accent-sage-soft)] px-3.5 py-2.5 text-xs font-semibold text-[var(--accent-sage)]"
          >
            {statusMessage}
          </div>
        ) : null}

        <div className="mt-4 space-y-3">
          {visibleRecs.map((rec) => (
            <article
              key={rec.id}
              className="rounded-2xl border border-[var(--border-subtle)] bg-[var(--bg-canvas)] p-4"
            >
              <div className="flex flex-wrap items-center justify-between gap-2">
                <span
                  className={`rounded-full px-2.5 py-0.5 text-[11px] font-bold uppercase tracking-wide ${
                    rec.kind === "save"
                      ? "bg-[var(--accent-sage-soft)] text-[var(--accent-sage)]"
                      : rec.kind === "credit"
                        ? "bg-[var(--accent-terracotta-soft)] text-[var(--accent-terracotta)]"
                        : "bg-[var(--accent-ochre-soft)] text-[var(--accent-ochre)]"
                  }`}
                >
                  {rec.kind === "save"
                    ? isHi
                      ? "बचत प्राथमिकता"
                      : "Savings First"
                    : rec.kind === "credit"
                      ? isHi
                        ? "डेमो मॉक • क्रेडिट"
                        : "Demo Mock • Credit"
                      : isHi
                        ? "डेमो मॉक • बीमा"
                        : "Demo Mock • Cover"}
                </span>

                {rec.is_mock_partner ? (
                  <span className="rounded-md border border-[var(--border-strong)] bg-[var(--bg-subtle)] px-2 py-0.5 text-[10px] font-bold text-[var(--ink-secondary)]">
                    NON-TRANSACTIONAL MOCK
                  </span>
                ) : null}
              </div>

              <h3 className="mt-2 text-base font-bold text-[var(--ink-primary)]">
                {isHi ? rec.title_hi : rec.title_en}
              </h3>
              <p className="mt-1 text-xs leading-relaxed text-[var(--ink-secondary)]">
                <strong>{isHi ? "कारण:" : "Why:"}</strong> {isHi ? rec.reason_hi : rec.reason_en}
              </p>
              <p className="mt-1.5 text-[11px] text-[var(--ink-muted)]">
                {isHi ? rec.terms_note_hi : rec.terms_note_en}
              </p>

              <div className="mt-3 flex flex-wrap gap-2">
                {rec.kind === "save" && rec.amount_paise ? (
                  <button
                    type="button"
                    onClick={() => handleSaveAction(rec.amount_paise ?? 10000)}
                    className="rounded-xl bg-[var(--accent-forest)] px-3.5 py-2 text-xs font-bold text-[#FCF9F2] hover:bg-[var(--accent-forest-hover)]"
                  >
                    {isHi
                      ? `सेफ्टी पॉट में ${formatINR(rec.amount_paise)} जोड़ें`
                      : `Add ${formatINR(rec.amount_paise)} to Safety Pot`}
                  </button>
                ) : (
                  <button
                    type="button"
                    onClick={() =>
                      setStatusMessage(
                        isHi
                          ? "यह केवल डेमो मॉक विकल्प है। वास्तविक उत्पादन में यह लाइसेंस प्राप्त पार्टनर द्वारा खुलेगा।"
                          : "Demo mock option previewed. In production, this routes to a regulated partner flow.",
                      )
                    }
                    className="rounded-xl border border-[var(--border-strong)] bg-[var(--bg-card)] px-3.5 py-2 text-xs font-bold text-[var(--ink-primary)] hover:bg-[var(--bg-subtle)]"
                  >
                    {isHi ? "डेमो विवरण देखें" : "Preview Mock Terms"}
                  </button>
                )}

                <button
                  type="button"
                  onClick={() => setDismissedIds((prev) => [...prev, rec.id])}
                  className="rounded-xl px-3 py-2 text-xs font-semibold text-[var(--ink-muted)] hover:bg-[var(--bg-subtle)]"
                >
                  {isHi ? "हटाएं" : "Dismiss"}
                </button>
              </div>
            </article>
          ))}
        </div>
      </section>
    </div>
  );
}
