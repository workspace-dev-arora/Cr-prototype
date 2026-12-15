# 02. Product, Functional & Software Requirements (PRD, FRS, SRS)

## Product Requirements Document (PRD)

### Target Personas

| Persona | Context | Primary Need |
| --- | --- | --- |
| **Ravi, 28 — Delivery partner** | Daily earnings and expenses; smartphone user; prefers Hindi; limited savings buffer | Know when income may dip and what practical step to take |
| **Imran, 35 — Cab driver** | Higher recurring costs including vehicle EMI and fuel | Understand downtime and breakdown impact before it becomes a crisis |

### Feature Catalogue & Priorities

| ID | Feature | Priority | MVP Behaviour |
| --- | --- | --- | --- |
| **F1** | Onboarding | P0 | Capture name, city, work type, language, and fixed monthly costs |
| **F2** | Income/expense logging | P0 | Quick-add flow designed for <= 3 taps and under 10 seconds |
| **F3** | 14-day forecast | P0 | Show expected daily income and confidence band (`p10`/`p90`) |
| **F4** | Weather risk layer | P0 | Adjust daily forecast using weather disruption rules |
| **F5** | Safety Runway | P0 | Show days of essential spending covered by savings |
| **F6** | Loss Estimator | P0 | Estimate income loss for `N` idle days |
| **F7** | Financial Shock Simulator | P0 | Model breakdown, income drop, unexpected expense, and illness |
| **F8** | Recommendation engine | P0 | Savings-first actions, then eligible emergency options and cover suggestions |
| **F9** | AI assistant | P0 | Explain user-specific risk and recommendations in chosen language |
| **F10** | Proactive alerts | P1 | Show risk notifications with at least 3 days' notice where forecast permits |
| **F11** | Weekly summary and streak | P1 | Summarise activity and savings behaviour |
| **F12** | Voice input/output | P2 | Future accessibility enhancement |
| **F13** | Multi-platform aggregation | P2 | Future integration of income from multiple platforms |

### Core User Journeys

1. **Onboard:** choose language -> enter work type and city -> enter fixed costs -> provide consent.
2. **Build financial picture:** add daily income and expenses -> dashboard refreshes.
3. **Understand risk:** view runway, 14-day forecast, weather signal, and active alerts.
4. **Explore impact:** open simulator -> select scenario and parameters -> compare before/after runway and balance.
5. **Take action:** review recommendation -> save, consider partner option, or dismiss.
6. **Ask for explanation:** assistant responds in the selected language using structured financial context.

### User Stories & Acceptance Criteria

| ID | User Story | Acceptance Criteria |
| --- | --- | --- |
| **US-01** | As a worker, I want to log today's earnings quickly. | Entry saves in <= 3 taps; dashboard totals update immediately. |
| **US-02** | As a worker, I want to see predicted income for the next 14 days. | Chart shows forecast and uncertainty band; recalculates after a new ledger entry. |
| **US-03** | As a worker, I want an early warning before a weather-related dip. | Where forecast allows, alert is surfaced >= 3 days ahead with expected loss and suggested action. |
| **US-04** | As a worker, I want to simulate a bike breakdown. | Output shows runway before/after, shortfall, and ranked next steps. |
| **US-05** | As a worker, I want to ask questions in Hindi. | Assistant replies in selected language, grounded in supplied data, under 120 words. |
| **US-06** | As a worker, I want an affordable savings plan. | Suggested savings never exceeds configurable share of forecast surplus or user cap. |

### UX & Accessibility Principles

- Mobile-first, icon-led interface with simple language and low-literacy support.
- Core actions should require no more than three taps where specified.
- Always show why an alert or recommendation appeared; avoid unexplained risk scores.
- Use Hindi and English at MVP; design language handling so additional Indian languages can be added.
- Display uncertainty and assumptions rather than presenting forecasts as guaranteed income.

---

## Functional Requirements Specification (FRS)

Priority labels inherit the PRD (`P0` = MVP required, `P1` = desirable for demo, `P2` = future scope).

| Req ID | Functional Requirement | Priority | Verification |
| --- | --- | --- | --- |
| **FR-01** | Onboard a worker with name, city, work type, language, and fixed monthly costs. | P0 | Create profile and verify persisted fields |
| **FR-02** | Capture and store explicit consent before financial data processing. | P0 | Attempt processing without consent; request must be blocked |
| **FR-03** | Allow a worker to add, view, and correct daily income entries. | P0 | Create/read/update ledger tests |
| **FR-04** | Allow a worker to add, view, and correct expense entries with categories. | P0 | Create/read/update ledger tests |
| **FR-05** | Compute a 14-day income forecast with `p10`/`p90` confidence bounds. | P0 | Forecast service unit and API tests |
| **FR-06** | Apply a weather factor to each forecast day when usable weather data exists. | P0 | Rule-boundary tests and missing-weather fallback test |
| **FR-07** | Calculate Safety Runway using savings balance and essential daily spend. | P0 | Formula tests including zero-spend edge case |
| **FR-08** | Estimate income loss for a specified number of idle days. | P0 | Compare expected output against deterministic examples |
| **FR-09** | Simulate supported financial shock scenarios and return before/after metrics. | P0 | Scenario-specific tests |
| **FR-10** | Rank savings, credit, and insurance recommendations using configured rules. | P0 | Rule precedence and safety tests |
| **FR-11** | Generate assistant responses from structured, de-identified context. | P0 | Prompt contract and PII leakage tests |
| **FR-12** | List active alerts and provide the reason and expected loss. | P0 | API and UI tests |
| **FR-13** | Surface proactive risk alerts when a qualifying risk is forecast >= 3 days ahead. | P1 | Time-window simulation |
| **FR-14** | Provide a weekly activity/savings summary. | P1 | Aggregation test |
| **FR-15** | Support voice input/output and multi-platform aggregation in a later release. | P2 | Not in MVP acceptance gate |

### Business Rules

- All user-visible forecast values must be labelled as estimates.
- Every alert must include a human-readable reason and a suggested next action.
- Recommendations must not exceed the configured savings cap.
- Credit must not be presented as the first response when available savings can cover the modeled shortfall.
- Partner options in the hackathon build must be visibly marked as demo/mock options.
- An assistant response must not claim loan approval, insurance issuance, claim acceptance, or guaranteed income.

### Edge Cases

| Case | Expected Behaviour |
| --- | --- |
| No income history | Use cohort prior; clearly mark low confidence |
| Fewer than 14 days of history | Blend observed data with cohort prior |
| No savings balance | Runway is 0 days when essential spend > 0 |
| Zero essential spend | Avoid divide-by-zero; display runway as not applicable or effectively uncapped with explanation |
| Weather API unavailable | Use cached data if available, otherwise neutral multiplier (`1.0`) and disclose missing weather signal |
| Negative or malformed ledger amount | Reject with HTTP 422 field-level validation error |
| LLM unavailable | Return deterministic localized response template |
| Duplicate client submission | Use idempotency key for write endpoints where implemented |
| User has not consented | Block financial processing and explain consent requirement |

---

## Software Requirements Specification (SRS)

### Non-Functional Requirements

| NFR ID | Area | Requirement / Target |
| --- | --- | --- |
| **NFR-01** | Performance | Dashboard load < 2s on 4G; forecast API < 1s under pilot/demo load |
| **NFR-02** | Usability | Core actions <= 3 taps; quick income/expense entry under 10 seconds |
| **NFR-03** | Language | Hindi and English for MVP; extensible language architecture |
| **NFR-04** | Availability | 99% availability target for pilot; demo may use best-effort hosting |
| **NFR-05** | Privacy | Explicit consent, data minimisation, export/deletion, encryption in transit and at rest |
| **NFR-06** | Explainability | Each alert and recommendation identifies its reason and contributing data |
| **NFR-07** | Reliability | Weather and LLM failures must degrade gracefully |
| **NFR-08** | Maintainability | Separate domain services and adapters; automated tests for core calculations |
| **NFR-09** | Security | Authenticated access, user-level isolation, rate limits, and secret management |

### Acceptance Gates

- All P0 user journeys work end-to-end with synthetic persona data.
- Forecast, runway, loss estimator, and simulator pass deterministic unit tests.
- Dashboard and forecast API meet target latency in the agreed demo environment.
- Consent gate, user data isolation, and deletion flow are demonstrated.
- LLM failure path and partner mock labelling are demonstrated.
- Team rehearses one fixed persona (Ravi) demo from onboarding through a shock simulation.
