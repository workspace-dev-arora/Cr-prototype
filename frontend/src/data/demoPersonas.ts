import type {
  ExpenseCategory,
  ExpenseEntry,
  IncomeEntry,
  PersonaProfile,
  WeatherForecastDay,
} from "../types/api";

const ANCHOR_DATE = new Date("2026-12-16T00:00:00Z");

function isoOffset(daysFromAnchor: number): string {
  const d = new Date(ANCHOR_DATE);
  d.setUTCDate(d.getUTCDate() + daysFromAnchor);
  return d.toISOString().slice(0, 10);
}

/** Deterministic PRNG (Mulberry32) so all 4 demo personas stay reproducible. */
function makeRng(seed: number): () => number {
  let state = seed >>> 0;
  return () => {
    state += 0x6d2b79f5;
    let t = Math.imul(state ^ (state >>> 15), 1 | state);
    t ^= t + Math.imul(t ^ (t >>> 7), 61 | t);
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}

function buildLedgerSeries(params: {
  prefix: string;
  seed: number;
  historyDays: number;
  baseWeekdayIncomePaise: number;
  weekendMult: number;
  dailyExpensePaise: number;
  platform: string;
  primaryCategory: ExpenseCategory;
}): { incomes: IncomeEntry[]; expenses: ExpenseEntry[] } {
  const rng = makeRng(params.seed);
  const incomes: IncomeEntry[] = [];
  const expenses: ExpenseEntry[] = [];

  for (let offset = params.historyDays; offset >= 1; offset--) {
    const entryDate = isoOffset(-offset);
    const weekday = new Date(`${entryDate}T00:00:00Z`).getUTCDay();
    const isWeekend = weekday === 0 || weekday === 6;
    let factor = isWeekend ? params.weekendMult : 1.0;

    if (rng() < 0.09) {
      factor *= 0.55; // occasional weather/low-demand dip
    }

    const noise = 0.84 + rng() * 0.32;
    const rawIncome = Math.round((params.baseWeekdayIncomePaise * factor * noise) / 100) * 100;
    const amountPaise = Math.max(20000, rawIncome);

    incomes.push({
      id: `${params.prefix}_inc_${offset}`,
      date: entryDate,
      amount_paise: amountPaise,
      platform: params.platform,
      hours_worked: Number((6.2 + rng() * 4.0).toFixed(1)),
    });

    const expNoise = 0.85 + rng() * 0.35;
    const expPaise = Math.max(5000, Math.round((params.dailyExpensePaise * expNoise) / 100) * 100);
    const altCategories: ExpenseCategory[] = [params.primaryCategory, "food", "maintenance"];
    const category =
      offset % 7 === 0 ? "maintenance" : offset % 3 === 0 ? "food" : altCategories[0];

    expenses.push({
      id: `${params.prefix}_exp_${offset}`,
      date: entryDate,
      amount_paise: expPaise,
      category,
      note:
        category === "fuel"
          ? "Daily fuel"
          : category === "maintenance"
            ? "Routine upkeep"
            : "Shift meal & water",
    });
  }

  return {
    incomes: incomes.reverse(),
    expenses: expenses.reverse(),
  };
}

function buildWeather14d(
  mode: "bengaluru_rain" | "delhi_heat" | "pune_shower" | "hyderabad_mild",
): WeatherForecastDay[] {
  const days: WeatherForecastDay[] = [];
  for (let i = 1; i <= 14; i++) {
    const date = isoOffset(i);
    if (mode === "bengaluru_rain" && (i === 4 || i === 5)) {
      days.push({
        date,
        rain_probability_pct: i === 4 ? 85 : 76,
        precipitation_mm: i === 4 ? 18 : 12,
        heat_index_c: 27,
        summary_en: "Heavy monsoon squall expected",
        summary_hi: "तेज़ बारिश और जलभराव की संभावना",
      });
    } else if (mode === "delhi_heat" && (i === 3 || i === 4 || i === 5)) {
      days.push({
        date,
        rain_probability_pct: 5,
        precipitation_mm: 0,
        heat_index_c: 44,
        summary_en: "Severe afternoon heatwave (>42°C)",
        summary_hi: "दोपहर में भीषण लू (>42°C)",
      });
    } else if (mode === "pune_shower" && i === 4) {
      days.push({
        date,
        rain_probability_pct: 78,
        precipitation_mm: 14,
        heat_index_c: 29,
        summary_en: "Heavy evening rain alert",
        summary_hi: "शाम को भारी बारिश की चेतावनी",
      });
    } else {
      days.push({
        date,
        rain_probability_pct: 15 + (i % 3) * 8,
        precipitation_mm: 0,
        heat_index_c: mode === "delhi_heat" ? 37 : 30,
        summary_en: "Clear shift conditions",
        summary_hi: "काम के लिए सामान्य मौसम",
      });
    }
  }
  return days;
}

const raviSeries = buildLedgerSeries({
  prefix: "ravi",
  seed: 101,
  historyDays: 75,
  baseWeekdayIncomePaise: 92000,
  weekendMult: 1.24,
  dailyExpensePaise: 18000,
  platform: "QuickDeliver",
  primaryCategory: "fuel",
});

const imranSeries = buildLedgerSeries({
  prefix: "imran",
  seed: 202,
  historyDays: 90,
  baseWeekdayIncomePaise: 148000,
  weekendMult: 1.2,
  dailyExpensePaise: 41000,
  platform: "MetroCab",
  primaryCategory: "fuel",
});

const anitaSeries = buildLedgerSeries({
  prefix: "anita",
  seed: 303,
  historyDays: 60,
  baseWeekdayIncomePaise: 78000,
  weekendMult: 1.15,
  dailyExpensePaise: 15000,
  platform: "InstantKart",
  primaryCategory: "fuel",
});

const karthikSeries = buildLedgerSeries({
  prefix: "karthik",
  seed: 404,
  historyDays: 10, // Explicit <14d sparse-history cohort blend demo (TC-005)
  baseWeekdayIncomePaise: 84000,
  weekendMult: 1.2,
  dailyExpensePaise: 16000,
  platform: "ZipDrop",
  primaryCategory: "fuel",
});

export function createInitialPersonas(): PersonaProfile[] {
  return [
    {
      id: "persona_ravi",
      name: "Ravi",
      age: 28,
      city: "Bengaluru",
      work_type: "delivery",
      language: "hi",
      phone_masked: "+91 ••••• 43210",
      role_label_en: "Delivery Partner • 75d history",
      role_label_hi: "डिलीवरी पार्टनर • 75 दिन डेटा",
      fixed_monthly_cost_paise: 1200000, // ₹12,000/mo
      savings_balance_paise: 360000, // ₹3,600 (~6.2d runway for medium risk demo)
      savings_target_paise: 1500000,
      daily_savings_cap_paise: 15000,
      consent_granted: true,
      policy_version: "v1.0",
      has_vehicle_cover: false,
      streak_days: 11,
      cohort_daily_prior_paise: 88000,
      income_entries: raviSeries.incomes,
      expense_entries: raviSeries.expenses,
      weather_14d: buildWeather14d("bengaluru_rain"),
    },
    {
      id: "persona_imran",
      name: "Imran",
      age: 35,
      city: "Delhi",
      work_type: "cab",
      language: "en",
      phone_masked: "+91 ••••• 88102",
      role_label_en: "Cab Driver • Vehicle EMI • 90d",
      role_label_hi: "कैब ड्राइवर • वाहन EMI • 90 दिन",
      fixed_monthly_cost_paise: 2100000, // ₹21,000/mo
      savings_balance_paise: 1150000, // ₹11,500 (~10.3d healthy runway)
      savings_target_paise: 3000000,
      daily_savings_cap_paise: 25000,
      consent_granted: true,
      policy_version: "v1.0",
      has_vehicle_cover: true,
      streak_days: 16,
      cohort_daily_prior_paise: 142000,
      income_entries: imranSeries.incomes,
      expense_entries: imranSeries.expenses,
      weather_14d: buildWeather14d("delhi_heat"),
    },
    {
      id: "persona_anita",
      name: "Anita",
      age: 30,
      city: "Pune",
      work_type: "delivery",
      language: "hi",
      phone_masked: "+91 ••••• 51940",
      role_label_en: "Quick-Commerce Rider • Low Buffer",
      role_label_hi: "क्विक-कॉमर्स राइडर • कम बचत",
      fixed_monthly_cost_paise: 950000, // ₹9,500/mo
      savings_balance_paise: 110000, // ₹1,100 (~2.3d high risk!)
      savings_target_paise: 1200000,
      daily_savings_cap_paise: 10000,
      consent_granted: true,
      policy_version: "v1.0",
      has_vehicle_cover: false,
      streak_days: 4,
      cohort_daily_prior_paise: 82000,
      income_entries: anitaSeries.incomes,
      expense_entries: anitaSeries.expenses,
      weather_14d: buildWeather14d("pune_shower"),
    },
    {
      id: "persona_karthik",
      name: "Karthik",
      age: 24,
      city: "Hyderabad",
      work_type: "delivery",
      language: "en",
      phone_masked: "+91 ••••• 77319",
      role_label_en: "New Courier • 10d Sparse History",
      role_label_hi: "नए कूरियर • 10 दिन सीमित डेटा",
      fixed_monthly_cost_paise: 850000, // ₹8,500/mo
      savings_balance_paise: 420000, // ₹4,200 (~9.4d runway)
      savings_target_paise: 1000000,
      daily_savings_cap_paise: 12000,
      consent_granted: true,
      policy_version: "v1.0",
      has_vehicle_cover: false,
      streak_days: 6,
      cohort_daily_prior_paise: 85000,
      income_entries: karthikSeries.incomes,
      expense_entries: karthikSeries.expenses,
      weather_14d: buildWeather14d("hyderabad_mild"),
    },
  ];
}
