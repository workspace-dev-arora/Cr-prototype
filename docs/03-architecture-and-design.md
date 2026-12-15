# 03. Architecture & Technical Design (TRD, HLD, TDD, LLD)

## Technical Requirements Document (TRD)

### Technical Requirements

| ID | Requirement |
| --- | --- |
| **TR-01** | Expose REST endpoints under `/api/v1` and publish OpenAPI documentation. |
| **TR-02** | Forecast must work with as little as 14 days of history and fall back to cohort priors. |
| **TR-03** | Fetch weather per worker city and cache for 3 hours (`10800s`). |
| **TR-04** | Send structured JSON context to the LLM; do not send raw PII; cap response length (`<= 120` words). |
| **TR-05** | Store monetary values as integer paise (`*_paise`) consistently across DB and APIs. |
| **TR-06** | Place credit and insurance integrations behind adapter interfaces with mock implementations. |
| **TR-07** | Keep secrets in environment variables; never commit secrets. |
| **TR-08** | Use structured logs and basic metrics for forecast error. |

### External Dependencies & Failure Behaviour

| Dependency | MVP Approach | Failure Behaviour |
| --- | --- | --- |
| **Weather provider** | Open-Meteo adapter; city-level lookup; 3-hour cache | Use last cached result or neutral weather factor (`1.0`); disclose stale/missing data |
| **LLM provider** | Assistant adapter with structured context | Fallback to deterministic localized templates |
| **Credit partner** | Mock adapter | Show clearly labelled demo option; no real application |
| **Insurance partner** | Mock adapter | Show indicative suggestion only; no cover or claim promise |
| **OTP provider** | Mock OTP | Use test credentials only; do not represent as production authentication |

---

## High-Level Design (HLD)

### Logical Component View

```mermaid
flowchart TB
    Client["PWA Client<br/>(Screens, Validation, Charts, i18n)"] -->|HTTPS / JSON| Gateway["FastAPI Gateway & Routers (/api/v1)"]
    Gateway --> Auth["Auth & User/Consent Service"]
    Gateway --> Ledger["Ledger Service"]
    Gateway --> Forecast["Forecast Service"]
    Gateway --> Risk["Risk Service"]
    Gateway --> Sim["Simulator Service"]
    Gateway --> Rec["Recommendation Engine"]
    Gateway --> Asst["Assistant Service"]

    Forecast --> WeatherAd["Weather Adapter (Open-Meteo + 3h cache)"]
    Rec --> PartnerAd["Partner Adapters (Credit & Insurance Mocks)"]
    Asst --> LLMAd["LLM Adapter + Deterministic Fallback"]

    Auth & Ledger & Forecast & Risk & Rec --> DB[("PostgreSQL / SQLite")]
```

### Key Data Flows

1. **Ledger update:** validate consent & ownership -> persist entry -> invalidate/recompute dashboard aggregates and forecast.
2. **Dashboard request:** load user profile and ledger -> obtain cached weather -> forecast -> risk metrics -> alerts and recommendations -> response.
3. **Simulator request:** validate scenario -> copy current financial state into an isolated simulation -> apply scenario -> calculate projected balance and runway -> rank actions -> return result without mutating the real ledger.
4. **Assistant request:** assemble minimal structured context -> remove direct identifiers -> call LLM -> validate length (`<= 120` words), language, and safety rules -> return response or deterministic fallback.

### Architecture Decisions

| Decision | Rationale | Status |
| --- | --- | --- |
| REST API with `/api/v1` | Simple, demo-friendly integration contract | Proposed |
| Modular monolith for MVP | Fast delivery while keeping domain boundaries clear | Proposed |
| Adapter pattern for external services | Allows mock providers now and approved integrations later | Required design direction |
| Synthetic data for demo | Avoids dependence on live worker financial data | Source requirement |
| Separate simulation from ledger | Prevents what-if scenarios from altering actual user balances | Proposed safety control |

---

## Technical & Low-Level Design (TDD / LLD)

### Service Contracts

| Service | Core Operations | Validation / Invariants |
| --- | --- | --- |
| `LedgerService` | `create_income`, `list_income`, `create_expense`, `list_expenses`, `update_savings` | User ownership; `amount_paise > 0`; valid date/category; consent gate |
| `ForecastService` | `build_baseline`, `apply_weather`, `calculate_interval`, `evaluate_mape` | 14-day horizon; non-negative expected income; `p10 <= expected <= p90` |
| `RiskService` | `daily_essential_spend`, `calculate_runway`, `calculate_shortfall`, `estimate_loss`, `classify_risk` | Guard zero denominator; configurable thresholds |
| `SimulatorService` | `validate_scenario`, `project_balance`, `calculate_impact` | Pure simulation; no ledger mutation; bounded duration and amount |
| `RecommendationService` | `evaluate_savings`, `evaluate_credit`, `evaluate_cover`, `rank_actions` | Savings-first; user cap; partner status and terms explicit |
| `AssistantService` | `build_context`, `redact_pii`, `generate_answer`, `fallback_answer` | No raw PII; `<= 120` words; no guarantees |

### Forecast Algorithm (MVP)

- **Baseline:** Exponentially weighted average of daily income per weekday over the last 28 days (`alpha = 0.3`).
- **Sparse history:** If fewer than 14 days exist, blend observed history with a synthetic cohort prior.
- **Weather multiplier `w`:** Bounded in `[0.3, 1.0]`. Initial heuristics:
  - Rain probability `> 70%` or precipitation `> 10 mm` -> `0.5`
  - Heat index `> 42 C` -> `0.7`
  - Otherwise -> `1.0`
- **Expected income:** `E[d] = max(0, baseline[weekday(d)] * w(d))`
- **Uncertainty bounds:** `p10 = max(0, E[d] - 1.28 * sigma)` and `p90 = max(E[d], E[d] + 1.28 * sigma)`, where `sigma` is derived from recent residuals.
- **Evaluation:** Rolling 7-day MAPE on held-out synthetic days (pilot target `<= 20%`).

### Risk Metrics

| Metric | Definition |
| --- | --- |
| **Average daily essential spend (`S`)** | `(fixed_monthly_cost_paise / 30) + trailing 28-day mean of variable expenses` |
| **Safety Runway** | `savings_balance_paise / S`; if `S == 0`, return a guarded non-finite state rather than dividing by zero |
| **Expected 14-day shortfall** | `max(0, sum(essential spend over 14d) - sum(expected income over 14d))` |
| **Loss Estimator** | `N * baseline daily income`, weather-adjusted where applicable |
| **Risk Level** | `high` if `runway < 3` days or `shortfall > 50% of savings`; `medium` if `runway` is `3-7` days; otherwise `low` (configurable) |

### Financial Shock Simulator Scenarios

| Scenario | Inputs | Simulation Effect |
| --- | --- | --- |
| `bike_breakdown` | `repair_cost_paise`, `downtime_days` | Zero work income during downtime; apply one-time repair outflow |
| `income_drop` | `percent`, `duration_days` | Reduce baseline income by percentage for duration |
| `unexpected_expense` | `amount_paise` | Apply one-time outflow |
| `illness` | `idle_days`, `medical_cost_paise` | Zero income during idle period; apply medical outflow |

### Recommendation Precedence

1. **Forecast surplus and `runway < 7` days:** Suggest daily micro-savings `= min(10% of forecast surplus, user_cap)`.
2. **`shortfall <= savings_balance`:** Recommend use of savings first; do **not** surface credit as default.
3. **`shortfall > savings_balance`:** Surface clearly labelled mock partner emergency-credit option with cost/repayment aligned to forecast income, subject to partner approval and terms.
4. **High-severity weather alert:** Suggest short-term trigger-based cover via licensed partner adapter (mocked in MVP).
5. **Accident/breakdown exposure and no cover:** Suggest accident or vehicle cover via partner adapter (mocked in MVP).

### Assistant Guardrails & Security Design

- Context contains structured JSON only (runway, forecast summary, alerts, scenario result, recommendations).
- Direct PII (name, phone) is stripped before external LLM calls and masked in logs.
- Responses capped at `<= 120` words in the user's selected language (`en` / `hi`), always attaching an estimate disclaimer and never promising loan approval or insurance coverage.
- Enforce TLS in deployment, short-lived JWT sessions, `user_id` scoping on every query, rate limits on `/auth/otp` and `/assistant`, explicit consent gates, and full deletion via `DELETE /api/v1/users/me`.
