import { useCallback, useMemo, useState } from "react";
import {
  HomeIcon,
  LedgerIcon,
  PulseIcon,
  ShieldCheckIcon,
  SparkChatIcon,
} from "./components/Icons";
import { OnboardingModal } from "./components/OnboardingModal";
import { QuickAddModal } from "./components/QuickAddModal";
import { ShiftguardLogo } from "./components/ShiftguardLogo";
import { SplashLoader } from "./components/SplashLoader";
import { createInitialPersonas } from "./data/demoPersonas";
import { UI_COPY } from "./i18n";
import { ActionPlanPage } from "./pages/ActionPlanPage";
import { AssistantPage } from "./pages/AssistantPage";
import { LedgerPage } from "./pages/LedgerPage";
import { OverviewPage } from "./pages/OverviewPage";
import { SimulatorPage } from "./pages/SimulatorPage";
import type { ExpenseCategory, Language, PersonaProfile, WorkType } from "./types/api";
import { buildDashboardSummary } from "./utils/financeEngine";

type TabId = "overview" | "simulator" | "actions" | "ledger" | "assistant";

export function App() {
  const [showSplash, setShowSplash] = useState(true);
  const [personas, setPersonas] = useState<PersonaProfile[]>(() => createInitialPersonas());
  const [activePersonaId, setActivePersonaId] = useState<string>("persona_ravi");
  const [language, setLanguage] = useState<Language>("hi");
  const [activeTab, setActiveTab] = useState<TabId>("overview");
  const [weatherOffline, setWeatherOffline] = useState(false);
  const [quickAddMode, setQuickAddMode] = useState<"income" | "expense" | null>(null);
  const [showOnboarding, setShowOnboarding] = useState(false);
  const [toast, setToast] = useState<string>("");

  const activePersona = useMemo(
    () => personas.find((p) => p.id === activePersonaId) ?? personas[0],
    [personas, activePersonaId],
  );

  const summary = useMemo(
    () => buildDashboardSummary(activePersona, weatherOffline),
    [activePersona, weatherOffline],
  );

  const copy = UI_COPY[language];
  const handleCloseSplash = useCallback(() => setShowSplash(false), []);

  function switchPersona(persona: PersonaProfile) {
    setActivePersonaId(persona.id);
    setLanguage(persona.language);
    setToast("");
  }

  function updateActivePersona(updater: (prev: PersonaProfile) => PersonaProfile) {
    setPersonas((prevList) =>
      prevList.map((p) => (p.id === activePersona.id ? updater(p) : p)),
    );
  }

  function handleSaveIncome(payload: {
    date: string;
    amount_paise: number;
    platform: string;
    hours_worked: number;
  }) {
    updateActivePersona((prev) => ({
      ...prev,
      streak_days: prev.streak_days + 1,
      income_entries: [
        {
          id: `inc_${Date.now()}`,
          ...payload,
        },
        ...prev.income_entries,
      ],
    }));
    setToast(
      language === "hi"
        ? "कमाई दर्ज हुई — डैशबोर्ड और पूर्वानुमान रिफ्रेश हो गए।"
        : "Income saved — dashboard and 14-day forecast refreshed.",
    );
  }

  function handleSaveExpense(payload: {
    date: string;
    amount_paise: number;
    category: ExpenseCategory;
    note: string;
  }) {
    updateActivePersona((prev) => ({
      ...prev,
      expense_entries: [
        {
          id: `exp_${Date.now()}`,
          ...payload,
        },
        ...prev.expense_entries,
      ],
    }));
    setToast(
      language === "hi"
        ? "खर्च दर्ज हुआ — सेफ्टी रनवे अपडेट हो गया।"
        : "Expense saved — Safety Runway updated.",
    );
  }

  function handleAddToSavings(amountPaise: number) {
    updateActivePersona((prev) => ({
      ...prev,
      savings_balance_paise: prev.savings_balance_paise + amountPaise,
    }));
  }

  function handleSaveProfile(updates: {
    name: string;
    city: string;
    work_type: WorkType;
    language: Language;
    fixed_monthly_cost_paise: number;
    daily_savings_cap_paise: number;
    consent_granted: boolean;
  }) {
    updateActivePersona((prev) => ({ ...prev, ...updates }));
    setLanguage(updates.language);
    setToast(
      updates.consent_granted
        ? language === "hi"
          ? "प्रोफ़ाइल और सहमति सेव की गई।"
          : "Profile and consent saved."
        : language === "hi"
          ? "सहमति वापस ली गई — वित्तीय गणना रोक दी गई है।"
          : "Consent revoked — financial processing blocked.",
    );
  }

  function handleExportJson() {
    const blob = new Blob([JSON.stringify(activePersona, null, 2)], {
      type: "application/json",
    });
    const url = URL.createObjectURL(blob);
    const link = document.createElement("a");
    link.href = url;
    link.download = `${activePersona.id}_export.json`;
    link.click();
    URL.revokeObjectURL(url);
  }

  function handleResetDemo() {
    const fresh = createInitialPersonas();
    setPersonas(fresh);
    setActivePersonaId("persona_ravi");
    setLanguage("hi");
    setShowOnboarding(false);
    setToast(
      language === "hi"
        ? "डेटा हटाकर डेमो फ़िक्स्चर रीसेट कर दिए गए।"
        : "User records cleared and synthetic demo fixtures reset.",
    );
  }

  const navItems: { id: TabId; label: string; icon: typeof HomeIcon }[] = [
    { id: "overview", label: copy.tabs.overview, icon: HomeIcon },
    { id: "simulator", label: copy.tabs.simulator, icon: PulseIcon },
    { id: "actions", label: copy.tabs.actions, icon: ShieldCheckIcon },
    { id: "ledger", label: copy.tabs.ledger, icon: LedgerIcon },
    { id: "assistant", label: copy.tabs.assistant, icon: SparkChatIcon },
  ];

  return (
    <div className="min-h-dvh pb-24 md:pb-10">
      {showSplash ? <SplashLoader language={language} onFinish={handleCloseSplash} /> : null}

      {/* Top Warm Sticky Header */}
      <header className="sticky top-0 z-30 border-b border-[var(--border-subtle)] bg-[var(--bg-canvas)]/92 backdrop-blur-md">
        <div className="mx-auto flex max-w-5xl items-center justify-between gap-3 px-4 py-3">
          <div className="flex items-center gap-3">
            <ShiftguardLogo size={38} />
            <div>
              <div className="flex items-center gap-2">
                <span className="text-base font-extrabold tracking-tight text-[var(--ink-primary)]">
                  SHIFTGUARD
                </span>
                <span className="hidden rounded-full border border-[var(--border-subtle)] bg-[var(--bg-subtle)] px-2 py-0.5 text-[10px] font-bold uppercase tracking-wider text-[var(--accent-forest)] sm:inline-block">
                  {copy.demoTag}
                </span>
              </div>
              <p className="text-xs font-medium text-[var(--ink-secondary)]">{copy.tagline}</p>
            </div>
          </div>

          <div className="flex items-center gap-2">
            <button
              type="button"
              onClick={() => setShowSplash(true)}
              className="hidden rounded-xl border border-[var(--border-subtle)] bg-[var(--bg-card)] px-2.5 py-1.5 text-xs font-semibold text-[var(--ink-secondary)] hover:bg-[var(--bg-subtle)] sm:inline-block"
            >
              {copy.replaySplash}
            </button>
            <button
              type="button"
              onClick={() => setShowOnboarding(true)}
              className="rounded-xl border border-[var(--border-strong)] bg-[var(--bg-card)] px-3 py-1.5 text-xs font-bold text-[var(--ink-primary)] hover:bg-[var(--bg-subtle)]"
            >
              {copy.onboardBtn}
            </button>
            <button
              type="button"
              onClick={() => setLanguage((prev) => (prev === "hi" ? "en" : "hi"))}
              className="rounded-xl bg-[var(--accent-forest)] px-3 py-1.5 text-xs font-bold text-[#FCF9F2] hover:bg-[var(--accent-forest-hover)]"
            >
              {language === "hi" ? "EN" : "हिंदी"}
            </button>
          </div>
        </div>

        {/* 4-Persona Demo Switcher Strip */}
        <div className="border-t border-[var(--border-subtle)] bg-[var(--bg-subtle)]/65">
          <div className="mx-auto flex max-w-5xl items-center gap-2 overflow-x-auto px-4 py-2">
            <span className="type-eyebrow shrink-0 text-[var(--ink-muted)]">
              {copy.personaBarLabel}:
            </span>
            {personas.map((p) => {
              const selected = p.id === activePersona.id;
              return (
                <button
                  key={p.id}
                  type="button"
                  onClick={() => switchPersona(p)}
                  className={`shrink-0 rounded-full border px-3 py-1 text-xs font-semibold transition-colors ${
                    selected
                      ? "border-[var(--accent-forest)] bg-[var(--bg-card)] text-[var(--accent-forest)] shadow-xs"
                      : "border-transparent bg-transparent text-[var(--ink-secondary)] hover:bg-[var(--bg-card)]/60"
                  }`}
                >
                  {p.name} ({p.city})
                </button>
              );
            })}
          </div>
        </div>
      </header>

      <main className="mx-auto max-w-5xl px-4 pt-4">
        {/* Desktop Top Navigation Pills */}
        <nav
          aria-label="Primary navigation"
          className="mb-4 hidden items-center gap-1.5 rounded-2xl border border-[var(--border-subtle)] bg-[var(--bg-card)] p-1.5 md:inline-flex"
        >
          {navItems.map((item) => {
            const Icon = item.icon;
            const active = activeTab === item.id;
            return (
              <button
                key={item.id}
                type="button"
                onClick={() => setActiveTab(item.id)}
                className={`flex items-center gap-2 rounded-xl px-3.5 py-2 text-xs font-bold transition-colors ${
                  active
                    ? "bg-[var(--accent-forest)] text-[#FCF9F2]"
                    : "text-[var(--ink-secondary)] hover:bg-[var(--bg-subtle)] hover:text-[var(--ink-primary)]"
                }`}
              >
                <Icon className="h-4 w-4" />
                <span>{item.label}</span>
              </button>
            );
          })}
        </nav>

        {/* Active Worker Context Banner */}
        <div className="mb-4 flex flex-wrap items-center justify-between gap-2 rounded-2xl border border-[var(--border-subtle)] bg-[var(--bg-card)] px-4 py-2.5">
          <div className="flex flex-wrap items-center gap-2 text-xs">
            <span className="font-bold text-[var(--ink-primary)]">
              {activePersona.name}, {activePersona.age}
            </span>
            <span className="text-[var(--ink-muted)]">•</span>
            <span className="text-[var(--ink-secondary)]">
              {language === "hi" ? activePersona.role_label_hi : activePersona.role_label_en}
            </span>
            <span className="text-[var(--ink-muted)]">•</span>
            <span className="font-mono-num text-[var(--ink-muted)]">{activePersona.phone_masked}</span>
          </div>
          <span className="text-[11px] font-semibold text-[var(--accent-forest)]">
            {activePersona.consent_granted
              ? language === "hi"
                ? "सहमति सक्रिय (v1.0)"
                : "Consent Active (v1.0)"
              : language === "hi"
                ? "सहमति लंबित"
                : "Consent Required"}
          </span>
        </div>

        {/* Live Status Toast */}
        {toast ? (
          <div
            role="status"
            aria-live="polite"
            className="mb-4 flex items-center justify-between gap-2 rounded-xl border border-[var(--accent-sage)]/30 bg-[var(--accent-sage-soft)] px-4 py-2.5 text-xs font-semibold text-[var(--accent-sage)]"
          >
            <span>{toast}</span>
            <button type="button" onClick={() => setToast("")} className="underline">
              {language === "hi" ? "ठीक है" : "Dismiss"}
            </button>
          </div>
        ) : null}

        {/* Consent Gate (FR-02, TC-001) */}
        {!activePersona.consent_granted ? (
          <section className="rounded-2xl border border-[var(--accent-terracotta)]/40 bg-[var(--bg-card)] p-6 text-center">
            <h2 className="type-section-title text-[var(--accent-terracotta)]">
              {copy.consentBlockedTitle}
            </h2>
            <p className="type-body mx-auto mt-2 max-w-lg text-[var(--ink-secondary)]">
              {copy.consentBlockedBody}
            </p>
            <button
              type="button"
              onClick={() => setShowOnboarding(true)}
              className="mt-4 rounded-xl bg-[var(--accent-forest)] px-5 py-2.5 text-sm font-bold text-[#FCF9F2]"
            >
              {copy.grantConsentBtn}
            </button>
          </section>
        ) : (
          <>
            {activeTab === "overview" ? (
              <OverviewPage
                persona={activePersona}
                summary={summary}
                language={language}
                weatherOffline={weatherOffline}
                onToggleWeatherOffline={() => setWeatherOffline((v) => !v)}
                onOpenQuickAdd={(m) => setQuickAddMode(m)}
                onNavigateTab={(t) => setActiveTab(t)}
              />
            ) : null}

            {activeTab === "simulator" ? (
              <SimulatorPage persona={activePersona} summary={summary} language={language} />
            ) : null}

            {activeTab === "actions" ? (
              <ActionPlanPage
                summary={summary}
                language={language}
                onAddToSavings={handleAddToSavings}
              />
            ) : null}

            {activeTab === "ledger" ? (
              <LedgerPage
                persona={activePersona}
                language={language}
                onOpenQuickAdd={(m) => setQuickAddMode(m)}
                onDeleteIncome={(id) =>
                  updateActivePersona((prev) => ({
                    ...prev,
                    income_entries: prev.income_entries.filter((e) => e.id !== id),
                  }))
                }
                onDeleteExpense={(id) =>
                  updateActivePersona((prev) => ({
                    ...prev,
                    expense_entries: prev.expense_entries.filter((e) => e.id !== id),
                  }))
                }
              />
            ) : null}

            {activeTab === "assistant" ? (
              <AssistantPage persona={activePersona} summary={summary} language={language} />
            ) : null}
          </>
        )}

        <footer className="mt-6 rounded-2xl border border-[var(--border-subtle)] bg-[var(--bg-subtle)] px-4 py-3 text-xs text-[var(--ink-secondary)]">
          {copy.estimateFooter}
        </footer>
      </main>

      {/* Mobile Bottom Navigation Bar */}
      <nav
        aria-label="Mobile navigation"
        className="fixed inset-x-0 bottom-0 z-30 grid grid-cols-5 border-t border-[var(--border-strong)] bg-[var(--bg-card)]/95 px-1 py-1.5 backdrop-blur-md md:hidden"
      >
        {navItems.map((item) => {
          const Icon = item.icon;
          const active = activeTab === item.id;
          return (
            <button
              key={item.id}
              type="button"
              onClick={() => setActiveTab(item.id)}
              className={`flex flex-col items-center justify-center gap-0.5 rounded-xl py-1.5 text-[11px] font-bold ${
                active ? "text-[var(--accent-forest)]" : "text-[var(--ink-muted)]"
              }`}
            >
              <Icon className="h-4 w-4" />
              <span className="truncate">{item.label}</span>
            </button>
          );
        })}
      </nav>

      {quickAddMode ? (
        <QuickAddModal
          mode={quickAddMode}
          language={language}
          defaultPlatform={activePersona.income_entries[0]?.platform ?? "delivery_demo"}
          onClose={() => setQuickAddMode(null)}
          onSaveIncome={handleSaveIncome}
          onSaveExpense={handleSaveExpense}
        />
      ) : null}

      {showOnboarding ? (
        <OnboardingModal
          persona={activePersona}
          language={language}
          onClose={() => setShowOnboarding(false)}
          onSaveProfile={handleSaveProfile}
          onExportData={handleExportJson}
          onDeleteReset={handleResetDemo}
        />
      ) : null}
    </div>
  );
}

export default App;
