export type Language = "en" | "hi";

export interface ApiStatusResponse {
  api_version: string;
  mode: string;
  currency: string;
  disclaimer: string;
}
export type WorkType = "delivery" | "cab" | "other";
export type ExpenseCategory =
  | "fuel"
  | "maintenance"
  | "food"
  | "rent"
  | "emi"
  | "medical"
  | "other";
export type RiskLevel = "low" | "medium" | "high";
export type WeatherSignalStatus = "live" | "cached" | "fallback_neutral";
export type ScenarioType =
  | "bike_breakdown"
  | "income_drop"
  | "unexpected_expense"
  | "illness";

export interface IncomeEntry {
  id: string;
  date: string; // YYYY-MM-DD
  amount_paise: number;
  platform: string;
  hours_worked: number;
}

export interface ExpenseEntry {
  id: string;
  date: string; // YYYY-MM-DD
  amount_paise: number;
  category: ExpenseCategory;
  note?: string;
}

export interface WeatherForecastDay {
  date: string;
  rain_probability_pct: number;
  precipitation_mm: number;
  heat_index_c: number;
  summary_en: string;
  summary_hi: string;
}

export interface PersonaProfile {
  id: string;
  name: string;
  age: number;
  city: string;
  work_type: WorkType;
  language: Language;
  phone_masked: string;
  role_label_en: string;
  role_label_hi: string;
  fixed_monthly_cost_paise: number;
  savings_balance_paise: number;
  savings_target_paise: number;
  daily_savings_cap_paise: number;
  consent_granted: boolean;
  policy_version: string;
  has_vehicle_cover: boolean;
  streak_days: number;
  cohort_daily_prior_paise: number;
  income_entries: IncomeEntry[];
  expense_entries: ExpenseEntry[];
  weather_14d: WeatherForecastDay[];
}

export interface ForecastPoint {
  date: string;
  label: string;
  expected_paise: number;
  p10_paise: number;
  p90_paise: number;
  weather_factor: number;
  weather_signal_status: WeatherSignalStatus;
  weather_reason_en: string;
  weather_reason_hi: string;
}

export interface AlertItem {
  id: string;
  type: "weather_dip" | "low_runway" | "sparse_history";
  severity: RiskLevel;
  days_ahead: number;
  expected_loss_paise: number;
  title_en: string;
  title_hi: string;
  reason_en: string;
  reason_hi: string;
  action_en: string;
  action_hi: string;
}

export interface RecommendationItem {
  id: string;
  kind: "save" | "credit" | "insurance";
  is_mock_partner: boolean;
  priority_rank: number;
  amount_paise?: number;
  title_en: string;
  title_hi: string;
  reason_en: string;
  reason_hi: string;
  terms_note_en: string;
  terms_note_hi: string;
}

export interface DashboardSummary {
  currency: "INR";
  history_days: number;
  is_sparse_history: boolean;
  daily_essential_spend_paise: number;
  baseline_daily_income_paise: number;
  savings_balance_paise: number;
  safety_runway_days: number | null;
  risk_level: RiskLevel;
  expected_14d_income_paise: number;
  expected_14d_spend_paise: number;
  expected_shortfall_paise: number;
  forecast: ForecastPoint[];
  active_alerts: AlertItem[];
  recommendations: RecommendationItem[];
}

export interface SimulateInput {
  scenario: ScenarioType;
  repair_cost_paise: number;
  downtime_days: number;
  percent: number;
  duration_days: number;
  amount_paise: number;
  idle_days: number;
  medical_cost_paise: number;
}

export interface ProjectedBalancePoint {
  day: number;
  date: string;
  label: string;
  baseline_balance_paise: number;
  simulated_balance_paise: number;
}

export interface SimulateResult {
  runway_before_days: number | null;
  runway_after_days: number | null;
  shortfall_paise: number;
  first_negative_day: number | null;
  projected_balance: ProjectedBalancePoint[];
  ranked_actions: RecommendationItem[];
}

export interface AssistantMessage {
  id: string;
  sender: "user" | "assistant";
  text: string;
  language: Language;
  word_count?: number;
  disclaimer?: string;
  used_fallback?: boolean;
  redacted_context_preview?: string;
}
