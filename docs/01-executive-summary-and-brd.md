# 01. Executive Summary & Business Requirements Document (BRD)

## Executive Summary

SHIFTGUARD is a mobile-first financial resilience platform for gig workers whose income is variable and whose work can be disrupted by weather, vehicle breakdowns, illness, or unexpected expenses. It combines:

- Daily income and expense logging
- A 14-day income forecast with uncertainty bounds
- Weather-aware risk signals
- Safety Runway & Loss Estimator
- Financial Shock Simulator
- Savings-first recommendations with contextual credit and insurance options
- A multilingual AI assistant (Hindi & English at MVP)

**Core differentiator:** Conventional expense tools primarily describe past spending, while loan products commonly respond after a shortfall. SHIFTGUARD aims to predict a potential crisis and support preparation before it occurs.

### Product Boundaries

- **MVP scope:** User-entered or synthetic financial data, forecast and risk calculations, simulator, recommendation cards, alerts, and Hindi/English assistant experience.
- **Out of scope for MVP:** Real loan origination, insurance issuance, KYC, live UPI or aggregator integrations, and production wallet functionality.
- **Partner boundaries:** Partner-facing credit and insurance experiences are represented through adapters and mocks until licensed partners, legal review, and integration approvals exist.

### Pilot Success Metrics

| Metric | Pilot Target |
| --- | --- |
| Weekly active users / registered users | >= 40% |
| Average runway-days improvement per user over 60 days | +2 days |
| Alert-to-action conversion | >= 15% |
| 7-day forecast MAPE | <= 20% |

*Targets are inherited from the source draft and should be treated as pilot goals, not validated outcomes.*

---

## Business Requirements Document (BRD)

### Background & Business Problem

Gig workers often receive income daily or weekly, while fixed costs such as rent, fuel, EMIs, and household expenses continue on schedule. Weather disruptions, vehicle repairs, and illness can abruptly reduce earnings. Limited savings buffers can push workers toward informal borrowing or expensive emergency credit. SHIFTGUARD addresses the preparedness gap by translating income patterns and disruption signals into understandable actions.

### Business Objectives

| ID | Objective | Business Measure |
| --- | --- | --- |
| **BO-1** | Reduce exposure to income shocks through early prediction and planning | Forecast and alert coverage; user-reported preparedness |
| **BO-2** | Increase savings habit and emergency-fund coverage | Runway days and savings contribution trend |
| **BO-3** | Deliver credit and insurance at relevant moments | Alert-to-action conversion; partner-qualified referrals |
| **BO-4** | Support recurring engagement and wallet activity for the host platform | WAU/registered users; savings-pot activity where available |

### Stakeholders

| Stakeholder | Interest / Responsibility |
| --- | --- |
| **Gig workers** | Financial stability, clear forecasts, savings, affordable emergency options |
| **Host platform / distribution partner** | Engagement, responsible product distribution, and wallet activity where supported |
| **Lenders (banks / NBFCs)** | Qualified demand and responsible, compliant lending journeys |
| **Insurers / brokers** | Contextual protection distribution through licensed entities |
| **Product & engineering team** | Usable MVP, reliable calculations, demo readiness |
| **Regulators / compliance reviewers** | Consent, privacy, fair lending, lawful insurance distribution, and data protection |

### Business Model Hypotheses

- Distribution commission from eligible credit and insurance referrals originated through contextual triggers.
- Potential increase in wallet balance and payment frequency through savings pots and plan top-ups, subject to product and wallet availability.
- Optional B2B2C sponsorship by aggregators or employers for worker safety-net features.

*Note: These are business-model hypotheses, not confirmed commercial agreements. Production execution depends on partner permissions and applicable regulation.*

### Scope & Exclusions

| In Scope for MVP | Explicitly Out of Scope for MVP |
| --- | --- |
| Daily income and expense ledger; forecast; weather-risk adjustment; runway and loss estimates; simulator; savings/credit/insurance recommendation cards; multilingual assistant; alerts | Actual credit approval/disbursement; insurance underwriting or issuance; KYC; live UPI/aggregator data ingestion; production wallet; guaranteed income or claims |

### Business Constraints & Risks

- Synthetic data and mocked partner APIs are used for the hackathon demonstration.
- Financial data is sensitive; explicit consent, data minimisation, secure storage, and deletion/export pathways are required.
- Forecast quality may be weak with sparse history; use weekday-seasonal baselines, cohort priors, and uncertainty bands.
- Credit and insurance journeys must be routed through appropriately regulated partners; legal review is required before production.
- Do not make the MVP dependent on any wallet authorisation or production wallet capability.
