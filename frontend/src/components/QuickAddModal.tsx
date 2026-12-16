import { useState, type FormEvent } from "react";
import type { ExpenseCategory, Language } from "../types/api";

interface QuickAddModalProps {
  mode: "income" | "expense";
  language: Language;
  defaultPlatform: string;
  onClose: () => void;
  onSaveIncome: (payload: {
    date: string;
    amount_paise: number;
    platform: string;
    hours_worked: number;
  }) => void;
  onSaveExpense: (payload: {
    date: string;
    amount_paise: number;
    category: ExpenseCategory;
    note: string;
  }) => void;
}

const INCOME_PRESETS_RUPEES = [500, 850, 1200, 1600];
const EXPENSE_PRESETS_RUPEES = [120, 200, 350, 500];

export function QuickAddModal({
  mode,
  language,
  defaultPlatform,
  onClose,
  onSaveIncome,
  onSaveExpense,
}: QuickAddModalProps) {
  const isHi = language === "hi";
  const [rupees, setRupees] = useState<string>(mode === "income" ? "850" : "150");
  const [date, setDate] = useState<string>("2026-12-16");
  const [hours, setHours] = useState<string>("8");
  const [category, setCategory] = useState<ExpenseCategory>("fuel");
  const [note, setNote] = useState<string>("");
  const [errorMsg, setErrorMsg] = useState<string>("");

  const presets = mode === "income" ? INCOME_PRESETS_RUPEES : EXPENSE_PRESETS_RUPEES;

  function handleSubmit(e: FormEvent) {
    e.preventDefault();
    const numeric = Number(rupees);
    if (!Number.isFinite(numeric) || numeric <= 0) {
      setErrorMsg(
        isHi
          ? "कृपया ₹0 से अधिक सही राशि दर्ज करें।"
          : "Please enter a positive rupee amount greater than ₹0.",
      );
      return;
    }

    const amountPaise = Math.round(numeric * 100);
    if (mode === "income") {
      onSaveIncome({
        date,
        amount_paise: amountPaise,
        platform: defaultPlatform,
        hours_worked: Math.min(24, Math.max(0, Number(hours) || 8)),
      });
    } else {
      onSaveExpense({
        date,
        amount_paise: amountPaise,
        category,
        note: note.trim() || `${category} entry`,
      });
    }
    onClose();
  }

  return (
    <div
      role="dialog"
      aria-modal="true"
      aria-labelledby="quick-add-heading"
      className="fixed inset-0 z-40 flex items-end justify-center bg-[#1b221e]/40 p-3 backdrop-blur-[2px] sm:items-center"
    >
      <div className="sg-anim-fade-up w-full max-w-md rounded-2xl border border-[var(--border-strong)] bg-[var(--bg-card)] p-5 shadow-2xl">
        <div className="flex items-start justify-between gap-3">
          <div>
            <p className="type-eyebrow text-[var(--accent-forest)]">
              {isHi ? "त्वरित प्रविष्टि (<= 3 टैप)" : "Quick Entry (<= 3 Taps)"}
            </p>
            <h2 id="quick-add-heading" className="type-section-title mt-1">
              {mode === "income"
                ? isHi
                  ? "आज की कमाई जोड़ें"
                  : "Log Daily Income"
                : isHi
                  ? "आज का खर्च जोड़ें"
                  : "Log Daily Expense"}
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

        <form onSubmit={handleSubmit} className="mt-4 space-y-4" noValidate>
          <div>
            <p className="type-caption mb-1.5 font-medium text-[var(--ink-secondary)]">
              {isHi ? "1-टैप त्वरित राशि" : "1-Tap Quick Amounts"}
            </p>
            <div className="grid grid-cols-4 gap-2">
              {presets.map((val) => (
                <button
                  key={val}
                  type="button"
                  onClick={() => {
                    setRupees(String(val));
                    setErrorMsg("");
                  }}
                  className={`num-tabular rounded-xl border px-2 py-2 text-sm font-semibold transition-colors ${
                    rupees === String(val)
                      ? "border-[var(--accent-forest)] bg-[var(--accent-forest-soft)] text-[var(--accent-forest)]"
                      : "border-[var(--border-subtle)] bg-[var(--bg-canvas)] text-[var(--ink-primary)] hover:bg-[var(--bg-subtle)]"
                  }`}
                >
                  ₹{val}
                </button>
              ))}
            </div>
          </div>

          <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
            <div>
              <label
                htmlFor="qa-amount"
                className="mb-1 block text-xs font-semibold text-[var(--ink-secondary)]"
              >
                {isHi ? "राशि (₹ में)" : "Amount (INR ₹)"} *
              </label>
              <input
                id="qa-amount"
                name="amount_rupees"
                type="text"
                inputMode="numeric"
                required
                value={rupees}
                onChange={(e) => {
                  setRupees(e.target.value.replace(/[^\d.]/g, ""));
                  setErrorMsg("");
                }}
                className="num-tabular w-full rounded-xl border border-[var(--border-strong)] bg-[var(--bg-canvas)] px-3 py-2 text-[var(--ink-primary)]"
              />
            </div>

            <div>
              <label
                htmlFor="qa-date"
                className="mb-1 block text-xs font-semibold text-[var(--ink-secondary)]"
              >
                {isHi ? "तारीख" : "Date"}
              </label>
              <input
                id="qa-date"
                name="entry_date"
                type="date"
                value={date}
                onChange={(e) => setDate(e.target.value)}
                className="num-tabular w-full rounded-xl border border-[var(--border-strong)] bg-[var(--bg-canvas)] px-3 py-2 text-[var(--ink-primary)]"
              />
            </div>
          </div>

          {mode === "income" ? (
            <div>
              <label
                htmlFor="qa-hours"
                className="mb-1 block text-xs font-semibold text-[var(--ink-secondary)]"
              >
                {isHi ? "काम के घंटे (वैकल्पिक)" : "Shift Hours (Optional)"}
              </label>
              <input
                id="qa-hours"
                name="hours_worked"
                type="text"
                inputMode="decimal"
                value={hours}
                onChange={(e) => setHours(e.target.value.replace(/[^\d.]/g, ""))}
                className="num-tabular w-full rounded-xl border border-[var(--border-strong)] bg-[var(--bg-canvas)] px-3 py-2 text-[var(--ink-primary)]"
              />
            </div>
          ) : (
            <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
              <div>
                <label
                  htmlFor="qa-cat"
                  className="mb-1 block text-xs font-semibold text-[var(--ink-secondary)]"
                >
                  {isHi ? "श्रेणी" : "Category"}
                </label>
                <select
                  id="qa-cat"
                  name="category"
                  value={category}
                  onChange={(e) => setCategory(e.target.value as ExpenseCategory)}
                  className="w-full rounded-xl border border-[var(--border-strong)] bg-[var(--bg-canvas)] px-3 py-2 text-[var(--ink-primary)]"
                >
                  <option value="fuel">{isHi ? "ईंधन (Fuel)" : "Fuel"}</option>
                  <option value="maintenance">{isHi ? "मरम्मत (Maintenance)" : "Maintenance"}</option>
                  <option value="food">{isHi ? "भोजन (Food)" : "Food"}</option>
                  <option value="rent">{isHi ? "किराया (Rent)" : "Rent"}</option>
                  <option value="emi">{isHi ? "ईएमआई (EMI)" : "EMI"}</option>
                  <option value="medical">{isHi ? "दवाई (Medical)" : "Medical"}</option>
                  <option value="other">{isHi ? "अन्य (Other)" : "Other"}</option>
                </select>
              </div>
              <div>
                <label
                  htmlFor="qa-note"
                  className="mb-1 block text-xs font-semibold text-[var(--ink-secondary)]"
                >
                  {isHi ? "नोट" : "Note"}
                </label>
                <input
                  id="qa-note"
                  name="note"
                  type="text"
                  maxLength={120}
                  value={note}
                  onChange={(e) => setNote(e.target.value)}
                  placeholder={isHi ? "जैसे: पेट्रोल" : "e.g. Petrol"}
                  className="w-full rounded-xl border border-[var(--border-strong)] bg-[var(--bg-canvas)] px-3 py-2 text-[var(--ink-primary)]"
                />
              </div>
            </div>
          )}

          {errorMsg ? (
            <p role="alert" className="rounded-lg bg-[var(--accent-terracotta-soft)] px-3 py-2 text-xs font-medium text-[var(--accent-terracotta)]">
              {errorMsg}
            </p>
          ) : null}

          <button
            type="submit"
            className="w-full rounded-xl bg-[var(--accent-forest)] px-4 py-3 text-sm font-bold text-[#FCF9F2] transition-colors hover:bg-[var(--accent-forest-hover)]"
          >
            {mode === "income"
              ? isHi
                ? "कमाई सेव करें"
                : "Save Income Entry"
              : isHi
                ? "खर्च सेव करें"
                : "Save Expense Entry"}
          </button>
        </form>
      </div>
    </div>
  );
}
