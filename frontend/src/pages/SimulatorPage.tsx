import { useMemo, useState } from "react";
import {
  CartesianGrid,
  Line,
  LineChart,
  ReferenceLine,
  ResponsiveContainer,
  Tooltip,
  XAxis,
  YAxis,
} from "recharts";
import type {
  DashboardSummary,
  Language,
  PersonaProfile,
  ScenarioType,
  SimulateInput,
} from "../types/api";
import { formatINR, runShockSimulation } from "../utils/financeEngine";

interface SimulatorPageProps {
  persona: PersonaProfile;
  summary: DashboardSummary;
  language: Language;
}

const DEFAULT_INPUT: SimulateInput = {
  scenario: "bike_breakdown",
  repair_cost_paise: 350000, // ₹3,500
  downtime_days: 3,
  percent: 40,
  duration_days: 5,
  amount_paise: 250000,
  idle_days: 4,
  medical_cost_paise: 200000,
};

export function SimulatorPage({ persona, summary, language }: SimulatorPageProps) {
  const isHi = language === "hi";
  const [input, setInput] = useState<SimulateInput>(DEFAULT_INPUT);

  const result = useMemo(
    () => runShockSimulation(persona, summary, input),
    [persona, summary, input],
  );

  const chartData = result.projected_balance.map((p) => ({
    label: p.label,
    baseline: Math.round(p.baseline_balance_paise / 100),
    simulated: Math.round(p.simulated_balance_paise / 100),
  }));

  const scenarios: { id: ScenarioType; labelEn: string; labelHi: string }[] = [
    { id: "bike_breakdown", labelEn: "Vehicle Breakdown", labelHi: "वाहन खराबी" },
    { id: "income_drop", labelEn: "Income Drop", labelHi: "कमाई में गिरावट" },
    { id: "unexpected_expense", labelEn: "Unexpected Expense", labelHi: "अचानक खर्च" },
    { id: "illness", labelEn: "Illness / Rest", labelHi: "बीमारी / आराम" },
  ];

  return (
    <div className="space-y-4">
      <section className="rounded-2xl border border-[var(--border-subtle)] bg-[var(--bg-card)] p-5 shadow-[0_8px_24px_-18px_rgba(27,34,30,0.2)]">
        <div className="flex flex-wrap items-center justify-between gap-2">
          <div>
            <p className="type-eyebrow text-[var(--accent-forest)]">
              {isHi ? "आर्थिक झटका सिम्युलेटर (What-If)" : "Financial Shock Simulator"}
            </p>
            <h2 className="type-section-title mt-1">
              {isHi
                ? "बिना असली खाता बदले झटके का असर जांचें"
                : "Test disruption impact safely"}
            </h2>
          </div>
          <span className="rounded-full border border-[var(--border-subtle)] bg-[var(--bg-subtle)] px-3 py-1 text-[11px] font-semibold text-[var(--ink-secondary)]">
            {isHi ? "सिर्फ सिम्युलेशन • खाता अपरिवर्तित" : "Pure Simulation • Ledger Unchanged"}
          </span>
        </div>

        {/* Scenario Pills */}
        <div className="mt-4 grid grid-cols-2 gap-2 sm:grid-cols-4">
          {scenarios.map((sc) => (
            <button
              key={sc.id}
              type="button"
              onClick={() => setInput((prev) => ({ ...prev, scenario: sc.id }))}
              className={`rounded-xl border px-3 py-2.5 text-xs font-bold transition-colors ${
                input.scenario === sc.id
                  ? "border-[var(--accent-forest)] bg-[var(--accent-forest)] text-[#FCF9F2]"
                  : "border-[var(--border-subtle)] bg-[var(--bg-canvas)] text-[var(--ink-primary)] hover:bg-[var(--bg-subtle)]"
              }`}
            >
              {isHi ? sc.labelHi : sc.labelEn}
            </button>
          ))}
        </div>

        {/* Scenario Parameter Controls */}
        <div className="mt-4 grid grid-cols-1 gap-4 rounded-xl bg-[var(--bg-subtle)] p-4 sm:grid-cols-2">
          {input.scenario === "bike_breakdown" ? (
            <>
              <div>
                <div className="flex justify-between text-xs font-semibold">
                  <label htmlFor="sim-repair">{isHi ? "मरम्मत खर्च" : "Repair Cost"}</label>
                  <span className="num-tabular">{formatINR(input.repair_cost_paise)}</span>
                </div>
                <input
                  id="sim-repair"
                  type="range"
                  min={50000}
                  max={1000000}
                  step={25000}
                  value={input.repair_cost_paise}
                  onChange={(e) =>
                    setInput((prev) => ({ ...prev, repair_cost_paise: Number(e.target.value) }))
                  }
                  className="mt-2 w-full accent-[var(--accent-terracotta)]"
                />
              </div>
              <div>
                <div className="flex justify-between text-xs font-semibold">
                  <label htmlFor="sim-downtime">{isHi ? "काम बंद दिन" : "Downtime Days"}</label>
                  <span className="num-tabular">{input.downtime_days}d</span>
                </div>
                <input
                  id="sim-downtime"
                  type="range"
                  min={1}
                  max={7}
                  value={input.downtime_days}
                  onChange={(e) =>
                    setInput((prev) => ({ ...prev, downtime_days: Number(e.target.value) }))
                  }
                  className="mt-2 w-full accent-[var(--accent-terracotta)]"
                />
              </div>
            </>
          ) : null}

          {input.scenario === "income_drop" ? (
            <>
              <div>
                <div className="flex justify-between text-xs font-semibold">
                  <label htmlFor="sim-drop">{isHi ? "कमाई में कमी (%)" : "Income Drop (%)"}</label>
                  <span className="num-tabular">{input.percent}%</span>
                </div>
                <input
                  id="sim-drop"
                  type="range"
                  min={10}
                  max={80}
                  step={5}
                  value={input.percent}
                  onChange={(e) =>
                    setInput((prev) => ({ ...prev, percent: Number(e.target.value) }))
                  }
                  className="mt-2 w-full accent-[var(--accent-terracotta)]"
                />
              </div>
              <div>
                <div className="flex justify-between text-xs font-semibold">
                  <label htmlFor="sim-dur">{isHi ? "अवधि (दिन)" : "Duration (Days)"}</label>
                  <span className="num-tabular">{input.duration_days}d</span>
                </div>
                <input
                  id="sim-dur"
                  type="range"
                  min={1}
                  max={14}
                  value={input.duration_days}
                  onChange={(e) =>
                    setInput((prev) => ({ ...prev, duration_days: Number(e.target.value) }))
                  }
                  className="mt-2 w-full accent-[var(--accent-terracotta)]"
                />
              </div>
            </>
          ) : null}

          {input.scenario === "unexpected_expense" ? (
            <div className="sm:col-span-2">
              <div className="flex justify-between text-xs font-semibold">
                <label htmlFor="sim-unexp">{isHi ? "एकमुश्त अचानक खर्च" : "One-Time Outflow"}</label>
                <span className="num-tabular">{formatINR(input.amount_paise)}</span>
              </div>
              <input
                id="sim-unexp"
                type="range"
                min={50000}
                max={1200000}
                step={25000}
                value={input.amount_paise}
                onChange={(e) =>
                  setInput((prev) => ({ ...prev, amount_paise: Number(e.target.value) }))
                }
                className="mt-2 w-full accent-[var(--accent-terracotta)]"
              />
            </div>
          ) : null}

          {input.scenario === "illness" ? (
            <>
              <div>
                <div className="flex justify-between text-xs font-semibold">
                  <label htmlFor="sim-med">{isHi ? "इलाज / दवाई खर्च" : "Medical Cost"}</label>
                  <span className="num-tabular">{formatINR(input.medical_cost_paise)}</span>
                </div>
                <input
                  id="sim-med"
                  type="range"
                  min={50000}
                  max={1000000}
                  step={25000}
                  value={input.medical_cost_paise}
                  onChange={(e) =>
                    setInput((prev) => ({ ...prev, medical_cost_paise: Number(e.target.value) }))
                  }
                  className="mt-2 w-full accent-[var(--accent-terracotta)]"
                />
              </div>
              <div>
                <div className="flex justify-between text-xs font-semibold">
                  <label htmlFor="sim-idle">{isHi ? "आराम के दिन" : "Idle Days"}</label>
                  <span className="num-tabular">{input.idle_days}d</span>
                </div>
                <input
                  id="sim-idle"
                  type="range"
                  min={1}
                  max={10}
                  value={input.idle_days}
                  onChange={(e) =>
                    setInput((prev) => ({ ...prev, idle_days: Number(e.target.value) }))
                  }
                  className="mt-2 w-full accent-[var(--accent-terracotta)]"
                />
              </div>
            </>
          ) : null}
        </div>

        {/* Before / After KPI Strip */}
        <div className="mt-4 grid grid-cols-2 gap-3 sm:grid-cols-4">
          <div className="rounded-xl border border-[var(--border-subtle)] bg-[var(--bg-canvas)] p-3">
            <p className="text-[11px] font-semibold text-[var(--ink-muted)]">
              {isHi ? "पहले का रनवे" : "Runway Before"}
            </p>
            <p className="num-tabular mt-0.5 text-lg font-bold">
              {result.runway_before_days ?? "∞"}d
            </p>
          </div>
          <div className="rounded-xl border border-[var(--border-subtle)] bg-[var(--bg-canvas)] p-3">
            <p className="text-[11px] font-semibold text-[var(--ink-muted)]">
              {isHi ? "झटके के बाद रनवे" : "Runway After"}
            </p>
            <p className="num-tabular mt-0.5 text-lg font-bold text-[var(--accent-terracotta)]">
              {result.runway_after_days ?? "∞"}d
            </p>
          </div>
          <div className="rounded-xl border border-[var(--border-subtle)] bg-[var(--bg-canvas)] p-3">
            <p className="text-[11px] font-semibold text-[var(--ink-muted)]">
              {isHi ? "अधिकतम कमी" : "Projected Shortfall"}
            </p>
            <p className="num-tabular mt-0.5 text-lg font-bold text-[var(--accent-terracotta)]">
              {formatINR(result.shortfall_paise)}
            </p>
          </div>
          <div className="rounded-xl border border-[var(--border-subtle)] bg-[var(--bg-canvas)] p-3">
            <p className="text-[11px] font-semibold text-[var(--ink-muted)]">
              {isHi ? "पहला निगेटिव दिन" : "First Negative Day"}
            </p>
            <p className="num-tabular mt-0.5 text-lg font-bold">
              {result.first_negative_day
                ? `${isHi ? "दिन" : "Day"} ${result.first_negative_day}`
                : isHi
                  ? "कोई नहीं"
                  : "None"}
            </p>
          </div>
        </div>

        {/* Balance Curve Chart */}
        <div className="mt-4 h-60 w-full">
          <ResponsiveContainer width="100%" height="100%">
            <LineChart data={chartData} margin={{ top: 8, right: 12, left: -12, bottom: 0 }}>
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
              <ReferenceLine y={0} stroke="#B84A27" strokeDasharray="4 4" />
              <Tooltip
                contentStyle={{
                  backgroundColor: "#FCF9F2",
                  border: "1px solid #C8BCA6",
                  borderRadius: "12px",
                  fontSize: "12px",
                }}
                formatter={(value: number, name: string) => [
                  `₹${value.toLocaleString("en-IN")}`,
                  name === "baseline"
                    ? isHi
                      ? "सामान्य बैलेंस"
                      : "Normal Curve"
                    : isHi
                      ? "झटके के बाद"
                      : "After Shock",
                ]}
              />
              <Line
                type="monotone"
                dataKey="baseline"
                stroke="#1D5B47"
                strokeWidth={2}
                dot={false}
              />
              <Line
                type="monotone"
                dataKey="simulated"
                stroke="#B84A27"
                strokeWidth={2.5}
                dot={false}
              />
            </LineChart>
          </ResponsiveContainer>
        </div>
      </section>
    </div>
  );
}
