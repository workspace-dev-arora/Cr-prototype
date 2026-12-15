export type Language = "en" | "hi";

export interface ForecastPoint {
  date: string;
  expected_paise: number;
  p10_paise: number;
  p90_paise: number;
  weather_factor: number;
  weather_signal_status: "live" | "cached" | "fallback_neutral";
}

export interface DashboardSummary {
  currency: "INR";
  savings_balance_paise: number;
  safety_runway_days: number | null;
  risk_level: "low" | "medium" | "high";
  expected_shortfall_paise: number;
  forecast: ForecastPoint[];
}

export interface ApiStatusResponse {
  api_version: string;
  mode: string;
  currency: string;
  disclaimer: string;
}
