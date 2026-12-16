import { useState, type FormEvent } from "react";
import type { Language, PersonaProfile, WorkType } from "../types/api";

interface OnboardingModalProps {
  persona: PersonaProfile;
  language: Language;
  onClose: () => void;
  onSaveProfile: (updates: {
    name: string;
    city: string;
    work_type: WorkType;
    language: Language;
    fixed_monthly_cost_paise: number;
    daily_savings_cap_paise: number;
    consent_granted: boolean;
  }) => void;
  onExportData: () => void;
  onDeleteReset: () => void;
}

export function OnboardingModal({
  persona,
  language,
  onClose,
  onSaveProfile,
  onExportData,
  onDeleteReset,
}: OnboardingModalProps) {
  const isHi = language === "hi";
  const [name, setName] = useState(persona.name);
  const [city, setCity] = useState(persona.city);
  const [workType, setWorkType] = useState<WorkType>(persona.work_type);
  const [prefLang, setPrefLang] = useState<Language>(persona.language);
  const [fixedCostRupees, setFixedCostRupees] = useState(
    String(Math.round(persona.fixed_monthly_cost_paise / 100)),
  );
  const [savingsCapRupees, setSavingsCapRupees] = useState(
    String(Math.round(persona.daily_savings_cap_paise / 100)),
  );
  const [consent, setConsent] = useState(persona.consent_granted);

  function handleSubmit(e: FormEvent) {
    e.preventDefault();
    onSaveProfile({
      name: name.trim() || persona.name,
      city: city.trim() || persona.city,
      work_type: workType,
      language: prefLang,
      fixed_monthly_cost_paise: Math.max(0, Math.round(Number(fixedCostRupees) || 0) * 100),
      daily_savings_cap_paise: Math.max(2000, Math.round(Number(savingsCapRupees) || 100) * 100),
      consent_granted: consent,
    });
    onClose();
  }

  return (
    <div
      role="dialog"
      aria-modal="true"
      aria-labelledby="onboard-heading"
      className="fixed inset-0 z-40 flex items-center justify-center bg-[#1b221e]/40 p-3 backdrop-blur-[2px]"
    >
      <div className="sg-anim-fade-up max-h-[90dvh] w-full max-w-lg overflow-y-auto rounded-2xl border border-[var(--border-strong)] bg-[var(--bg-card)] p-5 shadow-2xl">
        <div className="flex items-start justify-between gap-3">
          <div>
            <p className="type-eyebrow text-[var(--accent-forest)]">
              {isHi ? "ऑनबोर्डिंग व गोपनीयता नियंत्रण" : "Onboarding & Privacy Control"}
            </p>
            <h2 id="onboard-heading" className="type-section-title mt-1">
              {isHi ? "वर्कर प्रोफ़ाइल और सहमति" : "Worker Profile & Consent"}
            </h2>
          </div>
          <button
            type="button"
            onClick={onClose}
            className="rounded-lg border border-[var(--border-subtle)] px-2.5 py-1 text-xs font-semibold text-[var(--ink-secondary)] hover:bg-[var(--bg-subtle)]"
          >
            {isHi ? "बंद करें" : "Close"}
          </button>
        </div>

        <form onSubmit={handleSubmit} className="mt-4 space-y-3.5">
          <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
            <div>
              <label htmlFor="ob-name" className="mb-1 block text-xs font-semibold text-[var(--ink-secondary)]">
                {isHi ? "नाम" : "Name"}
              </label>
              <input
                id="ob-name"
                type="text"
                value={name}
                onChange={(e) => setName(e.target.value)}
                className="w-full rounded-xl border border-[var(--border-strong)] bg-[var(--bg-canvas)] px-3 py-2"
              />
            </div>
            <div>
              <label htmlFor="ob-city" className="mb-1 block text-xs font-semibold text-[var(--ink-secondary)]">
                {isHi ? "शहर" : "City"}
              </label>
              <input
                id="ob-city"
                type="text"
                value={city}
                onChange={(e) => setCity(e.target.value)}
                className="w-full rounded-xl border border-[var(--border-strong)] bg-[var(--bg-canvas)] px-3 py-2"
              />
            </div>
          </div>

          <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
            <div>
              <label htmlFor="ob-work" className="mb-1 block text-xs font-semibold text-[var(--ink-secondary)]">
                {isHi ? "काम का प्रकार" : "Work Type"}
              </label>
              <select
                id="ob-work"
                value={workType}
                onChange={(e) => setWorkType(e.target.value as WorkType)}
                className="w-full rounded-xl border border-[var(--border-strong)] bg-[var(--bg-canvas)] px-3 py-2"
              >
                <option value="delivery">{isHi ? "डिलीवरी पार्टनर" : "Delivery Partner"}</option>
                <option value="cab">{isHi ? "कैब ड्राइवर" : "Cab Driver"}</option>
                <option value="other">{isHi ? "अन्य गिग कार्य" : "Other Gig Work"}</option>
              </select>
            </div>
            <div>
              <label htmlFor="ob-lang" className="mb-1 block text-xs font-semibold text-[var(--ink-secondary)]">
                {isHi ? "पसंदीदा भाषा" : "Preferred Language"}
              </label>
              <select
                id="ob-lang"
                value={prefLang}
                onChange={(e) => setPrefLang(e.target.value as Language)}
                className="w-full rounded-xl border border-[var(--border-strong)] bg-[var(--bg-canvas)] px-3 py-2"
              >
                <option value="hi">हिंदी (Hindi)</option>
                <option value="en">English</option>
              </select>
            </div>
          </div>

          <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
            <div>
              <label htmlFor="ob-fixed" className="mb-1 block text-xs font-semibold text-[var(--ink-secondary)]">
                {isHi ? "मासिक निश्चित खर्च (₹)" : "Fixed Monthly Cost (₹)"}
              </label>
              <input
                id="ob-fixed"
                type="text"
                inputMode="numeric"
                value={fixedCostRupees}
                onChange={(e) => setFixedCostRupees(e.target.value.replace(/[^\d]/g, ""))}
                className="num-tabular w-full rounded-xl border border-[var(--border-strong)] bg-[var(--bg-canvas)] px-3 py-2"
              />
            </div>
            <div>
              <label htmlFor="ob-cap" className="mb-1 block text-xs font-semibold text-[var(--ink-secondary)]">
                {isHi ? "दैनिक बचत सीमा (₹)" : "Daily Savings Cap (₹)"}
              </label>
              <input
                id="ob-cap"
                type="text"
                inputMode="numeric"
                value={savingsCapRupees}
                onChange={(e) => setSavingsCapRupees(e.target.value.replace(/[^\d]/g, ""))}
                className="num-tabular w-full rounded-xl border border-[var(--border-strong)] bg-[var(--bg-canvas)] px-3 py-2"
              />
            </div>
          </div>

          <div className="rounded-xl border border-[var(--border-subtle)] bg-[var(--bg-subtle)] p-3">
            <label className="flex cursor-pointer items-start gap-3">
              <input
                type="checkbox"
                checked={consent}
                onChange={(e) => setConsent(e.target.checked)}
                className="mt-1 h-4 w-4 accent-[var(--accent-forest)]"
              />
              <span className="text-xs leading-relaxed text-[var(--ink-primary)]">
                {isHi
                  ? "मैं अपनी आय/खर्च प्रविष्टियों के आधार पर 14-दिन का अनुमान, सेफ्टी रनवे और सलाह तैयार करने की स्पष्ट सहमति (Policy v1.0) देता/देती हूँ। अनचेक करने पर डेटा प्रोसेसिंग रुक जाएगी।"
                  : "I grant explicit consent (Policy v1.0) to process my ledger entries for 14-day forecasts, Safety Runway, and recommendations. Unchecking blocks financial processing (FR-02)."}
              </span>
            </label>
          </div>

          <button
            type="submit"
            className="w-full rounded-xl bg-[var(--accent-forest)] px-4 py-3 text-sm font-bold text-[#FCF9F2] hover:bg-[var(--accent-forest-hover)]"
          >
            {isHi ? "प्रोफ़ाइल व सहमति सेव करें" : "Save Profile & Consent"}
          </button>
        </form>

        <div className="mt-4 flex flex-wrap items-center justify-between gap-2 border-t border-[var(--border-subtle)] pt-3">
          <button
            type="button"
            onClick={onExportData}
            className="rounded-lg border border-[var(--border-strong)] px-3 py-1.5 text-xs font-semibold text-[var(--ink-primary)] hover:bg-[var(--bg-subtle)]"
          >
            {isHi ? "JSON डेटा एक्सपोर्ट करें" : "Export My JSON Data"}
          </button>
          <button
            type="button"
            onClick={onDeleteReset}
            className="rounded-lg border border-[var(--accent-terracotta)]/40 bg-[var(--accent-terracotta-soft)] px-3 py-1.5 text-xs font-semibold text-[var(--accent-terracotta)] hover:opacity-90"
          >
            {isHi ? "डेटा हटाएं / डेमो रीसेट करें" : "Delete Data / Reset Demo"}
          </button>
        </div>
      </div>
    </div>
  );
}
