import { useState } from "react";
import {
  Area,
  AreaChart,
  CartesianGrid,
  ResponsiveContainer,
  Tooltip,
  XAxis,
  YAxis,
} from "recharts";
import type { DashboardSummary, Language, PersonaProfile } from "../types/api";
import { formatINR } from "../utils/financeEngine";
import { CloudAlertIcon } from "../components/Icons";

interface OverviewPageProps {
  persona: PersonaProfile;
  summary: DashboardSummary;
  language: Language;
  weatherOffline: boolean;
  onToggleWeatherOffline: () => void;
  onOpenQuickAdd: (mode: "income" | "expense") => void;
  onNavigateTab: (tab: "simulator" | "actions") => void;
}

export function OverviewPage({
  persona,
  summary,
  language,
  weatherOffline,
  onToggleWeatherOffline,
  onOpenQuickAdd,
  onNavigateTab,
}: OverviewPageProps) {
  const isHi = language === "hi";
  const [idleDays, setIdleDays] = useState<number>(3);

  const riskBadgeStyle =
    summary.risk_level === "high"
      ? "bg-[var(--accent-terracotta-soft)] text-[var(--accent-terracotta)] border-[var(--accent-terracotta)]/30"
      : summary.risk_level === "medium"
        ? "bg-[var(--accent-ochre-soft)] text-[var(--accent-ochre)] border-[var(--accent-ochre)]/30"
        : "bg-[var(--accent-sage-soft)] text-[var(--accent-sage)] border-[var(--accent-sage)]/30";

  const riskLabel =
    summary.risk_level === "high"
      ? isHi
        ? "उच्च जोखिम"
        : "High Risk"
      : summary.risk_level === "medium"
        ? isHi
          ? "मध्यम जोखिम"
          : "Medium Risk"
        : isHi
          ? "सुरक्षित स्तर"
          : "Low Risk";

  const savingsProgress = Math.min(
    100,
    Math.round((summary.savings_balance_paise / Math.max(1, persona.savings_target_paise)) * 100),
  );

  const weatherAffectedDays = summary.forecast.filter((f) => f.weather_factor < 1.0);
  const idleLossPaise = idleDays * summary.baseline_daily_income_paise;

  const chartData = summary.forecast.map((pt) => ({
    label: pt.label,
    expected: Math.round(pt.expected_paise / 100),
    p10: Math.round(pt.p10_paise / 100),
    p90: Math.round(pt.p90_paise / 100),
    weatherFactor: pt.weather_factor,
  }));

  return (
    <div className="space-y-4">
      {/* Hero Safety Runway + Quick Actions */}
      <section className="grid grid-cols-1 gap-4 lg:grid-cols-12">
        <div className="rounded-2xl border border-[var(--border-subtle)] bg-[var(--bg-card)] p-5 shadow-[0_8px_24px_-18px_rgba(27,34,30,0.22)] lg:col-span-7">
          <div className="flex flex-wrap items-center justify-between gap-2">
            <span className="type-eyebrow text-[var(--ink-muted)]">
              {isHi ? "सेफ्टी रनवे (बचत सुरक्षा)" : "Safety Runway"}
            </span>
            <span className={`rounded-full border px-2.5 py-0.5 text-xs font-bold ${riskBadgeStyle}`}>
              {riskLabel}
            </span>
          </div>

          <div className="mt-3 flex flex-wrap items-baseline gap-3">
            <p className="type-hero-metric text-[var(--ink-primary)]">
              {summary.safety_runway_days === null
                ? isHi
                  ? "असीमित"
                  : "Uncapped"
                : `${summary.safety_runway_days} ${isHi ? "दिन" : "days"}`}
            </p>
            <p className="type-caption text-[var(--ink-secondary)]">
              {isHi
                ? `रोज़ का ज़रूरी खर्च: ${formatINR(summary.daily_essential_spend_paise)}/दिन`
                : `Essential spend: ${formatINR(summary.daily_essential_spend_paise)}/day`}
            </p>
          </div>

          {/* Savings buffer progress */}
          <div className="mt-4 rounded-xl bg-[var(--bg-subtle)] p-3.5">
            <div className="flex items-center justify-between text-xs font-semibold">
              <span className="text-[var(--ink-secondary)]">
                {isHi ? "वर्तमान बचत बफर" : "Current Savings Buffer"}
              </span>
              <span className="num-tabular text-[var(--ink-primary)]">
                {formatINR(summary.savings_balance_paise)} / {formatINR(persona.savings_target_paise)}
              </span>
            </div>
            <div className="mt-2 h-2 w-full overflow-hidden rounded-full bg-[var(--bg-muted)]">
              <div
                className="h-full rounded-full bg-[var(--accent-forest)] transition-all duration-300"
                style={{ width: `${savingsProgress}%` }}
              />
            </div>
          </div>

          {/* Quick-add buttons (<= 3 taps) */}
          <div className="mt-4 grid grid-cols-2 gap-2.5">
            <button
              type="button"
              onClick={() => onOpenQuickAdd("income")}
              className="rounded-xl bg-[var(--accent-forest)] px-3.5 py-2.5 text-sm font-bold text-[#FCF9F2] transition-colors hover:bg-[var(--accent-forest-hover)]"
            >
              {isHi ? "+ कमाई जोड़ें" : "+ Log Income"}
            </button>
            <button
              type="button"
              onClick={() => onOpenQuickAdd("expense")}
              className="rounded-xl border border-[var(--border-strong)] bg-[var(--bg-canvas)] px-3.5 py-2.5 text-sm font-bold text-[var(--ink-primary)] transition-colors hover:bg-[var(--bg-subtle)]"
            >
              {isHi ? "+ खर्च जोड़ें" : "+ Log Expense"}
            </button>
          </div>
        </div>

        {/* Loss Estimator + 14-day Outlook Snapshot */}
        <div className="flex flex-col justify-between gap-4 rounded-2xl border border-[var(--border-subtle)] bg-[var(--bg-card)] p-5 shadow-[0_8px_24px_-18px_rgba(27,34,30,0.22)] lg:col-span-5">
          <div>
            <p className="type-eyebrow text-[var(--ink-muted)]">
              {isHi ? "नुकसान अनुमानक (Loss Estimator)" : "Idle-Day Loss Estimator"}
            </p>
            <div className="mt-2 flex items-baseline justify-between gap-2">
              <p className="num-tabular text-2xl font-extrabold text-[var(--accent-terracotta)]">
                {formatINR(idleLossPaise)}
              </p>
              <span className="num-tabular text-xs font-semibold text-[var(--ink-secondary)]">
                {idleDays} {isHi ? "दिन काम बंद" : "idle days"}
              </span>
            </div>
            <label htmlFor="idle-days-range" className="sr-only">
              {isHi ? "काम बंद रहने के दिन" : "Idle days"}
            </label>
            <input
              id="idle-days-range"
              type="range"
              min={1}
              max={7}
              value={idleDays}
              onChange={(e) => setIdleDays(Number(e.target.value))}
              className="mt-2 w-full accent-[var(--accent-terracotta)]"
            />
            <div className="flex justify-between text-[11px] font-medium text-[var(--ink-muted)]">
              <span>1d</span>
              <span>3d</span>
              <span>5d</span>
              <span>7d</span>
            </div>
          </div>

          <div className="grid grid-cols-2 gap-2.5 border-t border-[var(--border-subtle)] pt-3.5">
            <div className="rounded-xl bg-[var(--bg-subtle)] p-2.5">
              <p className="text-[11px] font-semibold text-[var(--ink-muted)]">
                {isHi ? "14-दिन अनुमानित कमाई" : "14d Expected Income"}
              </p>
              <p className="num-tabular mt-0.5 text-base font-bold text-[var(--ink-primary)]">
                {formatINR(summary.expected_14d_income_paise)}
              </p>
            </div>
            <div className="rounded-xl bg-[var(--bg-subtle)] p-2.5">
              <p className="text-[11px] font-semibold text-[var(--ink-muted)]">
                {isHi ? "अनुमानित कमी (Shortfall)" : "14d Shortfall"}
              </p>
              <p
                className={`num-tabular mt-0.5 text-base font-bold ${
                  summary.expected_shortfall_paise > 0
                    ? "text-[var(--accent-terracotta)]"
                    : "text-[var(--accent-sage)]"
                }`}
              >
                {summary.expected_shortfall_paise > 0
                  ? formatINR(summary.expected_shortfall_paise)
                  : "₹0"}
              </p>
            </div>
          </div>

          <div className="flex gap-2">
            <button
              type="button"
              onClick={() => onNavigateTab("simulator")}
              className="flex-1 rounded-xl border border-[var(--border-strong)] bg-[var(--bg-canvas)] px-3 py-2 text-xs font-bold text-[var(--ink-primary)] hover:bg-[var(--bg-subtle)]"
            >
              {isHi ? "शॉक सिम्युलेट करें →" : "Run Shock Simulator →"}
            </button>
            <button
              type="button"
              onClick={() => onNavigateTab("actions")}
              className="flex-1 rounded-xl bg-[var(--accent-forest-soft)] px-3 py-2 text-xs font-bold text-[var(--accent-forest)] hover:opacity-90"
            >
              {isHi ? "सुझाव देखें →" : "Action Plan →"}
            </button>
          </div>
        </div>
      </section>

      {/* Proactive Alerts with Plain-Language Reason */}
      {summary.active_alerts.length > 0 ? (
        <section className="rounded-2xl border border-[var(--border-subtle)] bg-[var(--bg-card)] p-4 shadow-[0_8px_24px_-18px_rgba(27,34,30,0.18)]">
          <div className="mb-3 flex flex-wrap items-center justify-between gap-2">
            <div className="flex items-center gap-2">
              <CloudAlertIcon className="h-4 w-4 text-[var(--accent-terracotta)]" />
              <h2 className="type-card-title">
                {isHi ? "प्रारंभिक चेतावनी व कारण" : "Early Alerts & Explanation"}
              </h2>
            </div>
            <button
              type="button"
              onClick={onToggleWeatherOffline}
              className={`rounded-full border px-2.5 py-1 text-[11px] font-semibold transition-colors ${
                weatherOffline
                  ? "border-[var(--accent-ochre)] bg-[var(--accent-ochre-soft)] text-[var(--accent-ochre)]"
                  : "border-[var(--border-subtle)] bg-[var(--bg-subtle)] text-[var(--ink-secondary)]"
              }`}
            >
              {weatherOffline
                ? isHi
                  ? "मौसम API: ऑफ़लाइन फ़ॉलबैक (1.0x)"
                  : "Weather API: Offline Fallback (1.0x)"
                : isHi
                  ? "मौसम API ऑफ़लाइन टेस्ट करें"
                  : "Test Weather Offline Fallback"}
            </button>
          </div>

          <div className="grid grid-cols-1 gap-2.5 md:grid-cols-2">
            {summary.active_alerts.map((alert) => (
              <article
                key={alert.id}
                className="rounded-xl border border-[var(--border-subtle)] bg-[var(--bg-canvas)] p-3.5"
              >
                <div className="flex items-start justify-between gap-2">
                  <h3 className="text-sm font-bold text-[var(--ink-primary)]">
                    {isHi ? alert.title_hi : alert.title_en}
                  </h3>
                  {alert.expected_loss_paise > 0 ? (
                    <span className="num-tabular shrink-0 rounded-md bg-[var(--accent-terracotta-soft)] px-2 py-0.5 text-[11px] font-bold text-[var(--accent-terracotta)]">
                      -{formatINR(alert.expected_loss_paise)}
                    </span>
                  ) : null}
                </div>
                <p className="mt-1 text-xs leading-relaxed text-[var(--ink-secondary)]">
                  {isHi ? alert.reason_hi : alert.reason_en}
                </p>
                <p className="mt-1.5 text-xs font-semibold text-[var(--accent-forest)]">
                  {isHi ? alert.action_hi : alert.action_en}
                </p>
              </article>
            ))}
          </div>
        </section>
      ) : null}

      {/* 14-Day Forecast Chart with p10-p90 Band */}
      <section className="rounded-2xl border border-[var(--border-subtle)] bg-[var(--bg-card)] p-5 shadow-[0_8px_24px_-18px_rgba(27,34,30,0.18)]">
        <div className="flex flex-wrap items-start justify-between gap-2">
          <div>
            <p className="type-eyebrow text-[var(--ink-muted)]">
              {isHi ? "14-दिन आय पूर्वानुमान (p10–p90 बैंड)" : "14-Day Income Forecast (p10–p90 Band)"}
            </p>
            <h2 className="type-card-title mt-1">
              {summary.is_sparse_history
                ? isHi
                  ? `${persona.city} • कोहोर्ट प्रायर ब्लेंड (${summary.history_days} दिन इतिहास)`
                  : `${persona.city} • Blended Cohort Prior (${summary.history_days}d history)`
                : isHi
                  ? `${persona.city} • मौसम-समायोजित अनुमान`
                  : `${persona.city} • Weather-Adjusted Estimate`}
            </h2>
          </div>
          <span className="rounded-full border border-[var(--border-subtle)] bg-[var(--bg-subtle)] px-2.5 py-0.5 text-[11px] font-semibold text-[var(--ink-secondary)]">
            {isHi ? "केवल अनुमान • गारंटी नहीं" : "Estimate Only • Not Guaranteed"}
          </span>
        </div>

        <div className="mt-4 h-64 w-full">
          <ResponsiveContainer width="100%" height="100%">
            <AreaChart data={chartData} margin={{ top: 8, right: 12, left: -12, bottom: 0 }}>
              <defs>
                <linearGradient id="sgBandFill" x1="0" y1="0" x2="0" y2="1">
                  <stop offset="5%" stopColor="#1D5B47" stopOpacity={0.18} />
                  <stop offset="95%" stopColor="#1D5B47" stopOpacity={0.03} />
                </linearGradient>
              </defs>
              <CartesianGrid strokeDasharray="3 3" stroke="#E4DCCB" />
              <XAxis
                dataKey="label"
                tick={{ fontSize: 11, fill: "#515953" }}
                axisLine={{ stroke: "#DED5C4" }}
                tickLine={false}
              />
              <YAxis
                tick={{ fontSize: 11, fill: "#515953" }}
                axisLine={false}
                tickLine={false}
                tickFormatter={(v) => `₹${v}`}
              />
              <Tooltip
                contentStyle={{
                  backgroundColor: "#FCF9F2",
                  border: "1px solid #C8BCA6",
                  borderRadius: "12px",
                  fontSize: "12px",
                  color: "#1B221E",
                }}
                formatter={(value: number, name: string) => [
                  `₹${value.toLocaleString("en-IN")}`,
                  name === "expected"
                    ? isHi
                      ? "अनुमानित आय"
                      : "Expected"
                    : name === "p90"
                      ? "P90 (High)"
                      : "P10 (Low)",
                ]}
              />
              <Area
                type="monotone"
                dataKey="p90"
                stroke="#85A99B"
                strokeDasharray="4 4"
                strokeWidth={1.5}
                fill="url(#sgBandFill)"
              />
              <Area
                type="monotone"
                dataKey="expected"
                stroke="#1D5B47"
                strokeWidth={2.5}
                fill="none"
              />
              <Area
                type="monotone"
                dataKey="p10"
                stroke="#B84A27"
                strokeDasharray="3 3"
                strokeWidth={1.5}
                fill="none"
              />
            </AreaChart>
          </ResponsiveContainer>
        </div>

        <div className="mt-3 flex flex-wrap items-center justify-between gap-2 border-t border-[var(--border-subtle)] pt-3 text-xs text-[var(--ink-secondary)]">
          <span>
            {weatherOffline
              ? isHi
                ? "मौसम सिग्नल उपलब्ध नहीं: सामान्य 1.0x गुणक लागू।"
                : "Weather signal unavailable: neutral 1.0x multiplier disclosed."
              : weatherAffectedDays.length > 0
                ? isHi
                  ? `${weatherAffectedDays.length} दिन मौसम जोखिम के कारण 0.5x–0.7x समायोजित।`
                  : `${weatherAffectedDays.length} days adjusted (0.5x–0.7x) for upcoming weather risk.`
                : isHi
                  ? "अगले 14 दिनों में मौसम सामान्य (1.0x) है।"
                  : "Weather conditions normal (1.0x) across the 14-day window."}
          </span>
        </div>
      </section>
    </div>
  );
}
