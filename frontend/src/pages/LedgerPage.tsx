import { useMemo, useState } from "react";
import type { Language, PersonaProfile } from "../types/api";
import { formatINR, formatShortDate } from "../utils/financeEngine";

interface LedgerPageProps {
  persona: PersonaProfile;
  language: Language;
  onOpenQuickAdd: (mode: "income" | "expense") => void;
  onDeleteIncome: (id: string) => void;
  onDeleteExpense: (id: string) => void;
}

export function LedgerPage({
  persona,
  language,
  onOpenQuickAdd,
  onDeleteIncome,
  onDeleteExpense,
}: LedgerPageProps) {
  const isHi = language === "hi";
  const [filter, setFilter] = useState<"all" | "income" | "expense">("all");

  const weeklyTotals = useMemo(() => {
    const last7Income = persona.income_entries.slice(0, 7).reduce((s, e) => s + e.amount_paise, 0);
    const last7Expense = persona.expense_entries.slice(0, 7).reduce((s, e) => s + e.amount_paise, 0);
    return {
      income: last7Income,
      expense: last7Expense,
      net: last7Income - last7Expense,
    };
  }, [persona]);

  const rows = useMemo(() => {
    const combined = [
      ...persona.income_entries.map((i) => ({
        id: i.id,
        kind: "income" as const,
        date: i.date,
        amount_paise: i.amount_paise,
        title: i.platform,
        subtitle: `${i.hours_worked}h`,
      })),
      ...persona.expense_entries.map((e) => ({
        id: e.id,
        kind: "expense" as const,
        date: e.date,
        amount_paise: e.amount_paise,
        title: e.category.toUpperCase(),
        subtitle: e.note ?? "",
      })),
    ].sort((a, b) => b.date.localeCompare(a.date));

    const filtered = filter === "all" ? combined : combined.filter((r) => r.kind === filter);
    return filtered.slice(0, 24);
  }, [persona, filter]);

  return (
    <div className="space-y-4">
      {/* Weekly Summary & Streak (F11) */}
      <section className="grid grid-cols-2 gap-3 sm:grid-cols-4">
        <div className="rounded-2xl border border-[var(--border-subtle)] bg-[var(--bg-card)] p-4">
          <p className="text-[11px] font-semibold text-[var(--ink-muted)]">
            {isHi ? "7-दिन कमाई" : "7d Income"}
          </p>
          <p className="num-tabular mt-1 text-lg font-extrabold text-[var(--accent-sage)]">
            {formatINR(weeklyTotals.income)}
          </p>
        </div>
        <div className="rounded-2xl border border-[var(--border-subtle)] bg-[var(--bg-card)] p-4">
          <p className="text-[11px] font-semibold text-[var(--ink-muted)]">
            {isHi ? "7-दिन खर्च" : "7d Expenses"}
          </p>
          <p className="num-tabular mt-1 text-lg font-extrabold text-[var(--accent-terracotta)]">
            {formatINR(weeklyTotals.expense)}
          </p>
        </div>
        <div className="rounded-2xl border border-[var(--border-subtle)] bg-[var(--bg-card)] p-4">
          <p className="text-[11px] font-semibold text-[var(--ink-muted)]">
            {isHi ? "साप्ताहिक शुद्ध" : "Weekly Net"}
          </p>
          <p className="num-tabular mt-1 text-lg font-extrabold text-[var(--ink-primary)]">
            {formatINR(weeklyTotals.net)}
          </p>
        </div>
        <div className="rounded-2xl border border-[var(--border-subtle)] bg-[var(--bg-card)] p-4">
          <p className="text-[11px] font-semibold text-[var(--ink-muted)]">
            {isHi ? "लॉगिंग स्ट्रीक" : "Logging Streak"}
          </p>
          <p className="num-tabular mt-1 text-lg font-extrabold text-[var(--accent-forest)]">
            {persona.streak_days} {isHi ? "दिन" : "days"}
          </p>
        </div>
      </section>

      {/* Filter & Entries List */}
      <section className="rounded-2xl border border-[var(--border-subtle)] bg-[var(--bg-card)] p-5 shadow-[0_8px_24px_-18px_rgba(27,34,30,0.18)]">
        <div className="flex flex-wrap items-center justify-between gap-3">
          <div className="flex gap-1.5 rounded-xl bg-[var(--bg-subtle)] p-1">
            {(["all", "income", "expense"] as const).map((key) => (
              <button
                key={key}
                type="button"
                onClick={() => setFilter(key)}
                className={`rounded-lg px-3 py-1.5 text-xs font-bold transition-colors ${
                  filter === key
                    ? "bg-[var(--bg-card)] text-[var(--ink-primary)] shadow-xs"
                    : "text-[var(--ink-secondary)] hover:text-[var(--ink-primary)]"
                }`}
              >
                {key === "all"
                  ? isHi
                    ? "सभी"
                    : "All"
                  : key === "income"
                    ? isHi
                      ? "कमाई"
                      : "Income"
                    : isHi
                      ? "खर्च"
                      : "Expenses"}
              </button>
            ))}
          </div>

          <div className="flex gap-2">
            <button
              type="button"
              onClick={() => onOpenQuickAdd("income")}
              className="rounded-xl bg-[var(--accent-forest)] px-3 py-1.5 text-xs font-bold text-[#FCF9F2]"
            >
              {isHi ? "+ कमाई" : "+ Income"}
            </button>
            <button
              type="button"
              onClick={() => onOpenQuickAdd("expense")}
              className="rounded-xl border border-[var(--border-strong)] bg-[var(--bg-canvas)] px-3 py-1.5 text-xs font-bold text-[var(--ink-primary)]"
            >
              {isHi ? "+ खर्च" : "+ Expense"}
            </button>
          </div>
        </div>

        <ul className="mt-4 divide-y divide-[var(--border-subtle)]">
          {rows.map((row) => (
            <li key={row.id} className="flex items-center justify-between gap-3 py-3">
              <div>
                <p className="text-sm font-bold text-[var(--ink-primary)]">{row.title}</p>
                <p className="text-xs text-[var(--ink-muted)]">
                  {formatShortDate(row.date)}
                  {row.subtitle ? ` • ${row.subtitle}` : ""}
                </p>
              </div>
              <div className="flex items-center gap-3">
                <span
                  className={`num-tabular text-sm font-extrabold ${
                    row.kind === "income"
                      ? "text-[var(--accent-sage)]"
                      : "text-[var(--accent-terracotta)]"
                  }`}
                >
                  {row.kind === "income" ? "+" : "-"}
                  {formatINR(row.amount_paise)}
                </span>
                <button
                  type="button"
                  onClick={() =>
                    row.kind === "income" ? onDeleteIncome(row.id) : onDeleteExpense(row.id)
                  }
                  aria-label={isHi ? "प्रविष्टि हटाएं" : "Delete entry"}
                  className="rounded-lg border border-[var(--border-subtle)] px-2 py-1 text-[11px] font-semibold text-[var(--ink-muted)] hover:bg-[var(--bg-subtle)] hover:text-[var(--accent-terracotta)]"
                >
                  {isHi ? "हटाएं" : "Remove"}
                </button>
              </div>
            </li>
          ))}
        </ul>
      </section>
    </div>
  );
}
