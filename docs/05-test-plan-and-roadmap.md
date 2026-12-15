# 05. Test Plan, Roadmap, Traceability & Safety Notes

## Test Plan

### Core Test Cases

| Test ID | Scenario | Expected Result |
| --- | --- | --- |
| **TC-001** | Create profile without consent | Financial processing blocked; consent prompt shown |
| **TC-002** | Add valid income entry | Entry persisted; dashboard refreshes |
| **TC-003** | Submit zero/negative income | `422` validation error; no record created |
| **TC-004** | Forecast with 60–90 days history | 14-day output generated with `p10`/`p90` |
| **TC-005** | Forecast with 10 days history | Cohort prior blended; confidence is appropriately lower |
| **TC-006** | Rain probability > 70% | Weather factor follows configured rule (`0.5`) |
| **TC-007** | Weather provider timeout and no cache | Forecast uses neutral factor (`1.0`) and indicates missing weather data |
| **TC-008** | Savings balance covers shortfall | Savings-first recommendation; no default credit offer |
| **TC-009** | Shortfall exceeds savings balance | Partner credit option may be surfaced with terms caveat |
| **TC-010** | Bike breakdown for 3 days | Income zeroed during downtime; repair cost deducted in simulation only |
| **TC-011** | LLM unavailable | Deterministic localized fallback returned |
| **TC-012** | User A requests User B record | Access denied; no data leakage |
| **TC-013** | Delete account (`DELETE /users/me`) | User-linked data removed/anonymised per approved policy |
| **TC-014** | Assistant prompt context contains PII | PII redacted before external model call |
| **TC-015** | Assistant response exceeds 120 words | Response constrained or safely shortened |

### Model Evaluation & Exit Criteria

- Compute rolling 7-day MAPE on held-out synthetic persona days; report sample size, zero-actual handling, model version, and weather-data availability. Pilot target: `<= 20%`.
- Exit criteria: all P0 test cases pass, zero critical privacy/security issues, forecast evaluation report reviewed, mobile & desktop smoke-checked, mock offers clearly labelled, and Ravi demo completes without manual DB edits.

---

## Hackathon Roadmap & Delivery Plan

### Hackathon MVP Phases

| Phase | Workstream | Deliverable / Exit Condition |
| --- | --- | --- |
| **1** | Foundation | Repository, agreed stack, schema, synthetic data generator, and three persona fixtures |
| **2** | Ledger + Forecast | Income/expense APIs, forecast service, weather adapter, and chart data |
| **3** | Risk + Simulator | Runway, loss estimator, alert rules, and shock simulation with tests |
| **4** | Frontend Dashboard | Onboarding, ledger quick-add, dashboard, forecast visualisation, and simulator UI |
| **5** | Assistant + Alerts | Hindi/English assistant, deterministic fallback, alerts, and recommendation cards |
| **6** | Hardening + Demo | Test suite, privacy/security checks, fixed Ravi demo script, and pitch polish |

---

## Requirements Traceability Matrix

| Business Goal / Feature | Requirement IDs | Design / API | Primary Tests |
| --- | --- | --- | --- |
| **BO-1: predict and prepare** | `FR-05`, `FR-06`, `FR-12`, `FR-13` | Forecast, Risk; `GET /forecast`, `GET /alerts` | `TC-004` to `TC-007` |
| **BO-2: improve savings runway** | `FR-07`, `FR-08`, `FR-10` | Risk, Recommendation; `GET /dashboard`, `GET /recommendations` | `TC-008`, `TC-009` |
| **BO-3: contextual partner options** | `FR-10` | Recommendation + Partner Adapters | `TC-008`, `TC-009` |
| **F1/F2: onboarding and ledger** | `FR-01` to `FR-04` | User, Consent, Ledger; `POST /users`, `/income`, `/expenses` | `TC-001` to `TC-003` |
| **F7: shock simulation** | `FR-09` | Simulator; `POST /simulate` | `TC-010` |
| **F9: multilingual assistant** | `FR-11` | Assistant; `POST /assistant` | `TC-011`, `TC-014`, `TC-015` |
| **Privacy and security** | `FR-02`; `NFR-05`, `NFR-09` | Consent, Auth, DB isolation; `DELETE /users/me` | `TC-001`, `TC-012` to `TC-014` |

---

## Assumptions and Open Decisions

| Item | Current Proposal / Assumption | Decision Owner |
| --- | --- | --- |
| **Frontend framework** | React (Vite) or Next.js; choose after team capability review | Tech lead |
| **Database** | PostgreSQL for shared deployment; SQLite may be used locally | Tech lead |
| **Currency representation** | Integer paise consistently in APIs and database | Backend lead |
| **Weather thresholds** | Initial heuristics; calibrate and label as heuristic | Data/ML lead |
| **Cohort priors** | Synthetic persona cohort averages for demo only | Data/ML lead |
| **Savings cap** | Configurable user cap; default `10%` of forecast surplus | Product lead |
| **Risk thresholds** | Runway `< 3` days High; `3-7` Medium; configurable | Product + data lead |
| **Consent wording & retention** | Must be reviewed before any real-user pilot | Compliance owner |
| **Partner products** | Mocks only until commercial and regulatory approvals | Partnerships / compliance |

---

## Appendix A — Ravi Demo Scenario Checklist

1. Load Ravi persona with synthetic 60–90 day income/expense history and savings balance.
2. Complete onboarding in Hindi and confirm explicit consent.
3. Add a new income entry (`<= 3` taps) and verify dashboard refresh.
4. Show 14-day forecast with `p10`/`p90` confidence band and weather risk explanation.
5. Show Safety Runway and Loss Estimator.
6. Run bike breakdown scenario (e.g., INR 3,500 repair cost, 3 downtime days) and compare before/after runway.
7. Show savings-first recommendation and clearly labelled mock partner option only if rules qualify.
8. Ask assistant a Hindi question (`Meri income agle hafte kam hogi kya?`) and verify response `< 120` words.
9. Demonstrate deterministic fallback when LLM is unavailable.
10. Close with pilot KPI targets and MVP limitations.

## Appendix B — Important Product & Safety Notes

- SHIFTGUARD forecasts are **estimates**, not guaranteed earnings or a promise of protection.
- Credit suggestions are **not loan approvals**; actual lending decisions, pricing, and terms belong to RBI-regulated lending partners.
- Insurance suggestions are **not insurance issuance, policy advice, or a guarantee of claim acceptance**; production distribution requires IRDAI-licensed partners.
- Weather rules in this draft are MVP heuristics and must not be represented as validated causal relationships.
- Never use synthetic demo outputs as evidence of real-world model performance.
- Any real-user pilot requires appropriate consent, security, privacy, and legal review.
