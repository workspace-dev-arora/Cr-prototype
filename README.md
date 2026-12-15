<div align="center">

# SHIFTGUARD

**AI-Powered Financial Safety Net for Gig Workers**

[![CI](https://github.com/workspace-dev-arora/Cr-prototype/actions/workflows/ci.yml/badge.svg)](https://github.com/workspace-dev-arora/Cr-prototype/actions/workflows/ci.yml)
[![License: MIT](https://img.shields.io/badge/License-MIT-blue.svg)](LICENSE)
[![Status](https://img.shields.io/badge/Stage-Hackathon%20MVP%20Scaffold-orange.svg)](docs/05-test-plan-and-roadmap.md)
[![API](https://img.shields.io/badge/API-%2Fapi%2Fv1%20OpenAPI%203.1-009688.svg)](docs/api/openapi.yaml)

*Predict income shocks early and help gig workers prepare before a crisis.*

[Documentation](docs/README.md) · [Architecture](docs/03-architecture-and-design.md) · [API & DB](docs/04-api-and-database.md) · [OpenAPI Spec](docs/api/openapi.yaml) · [Roadmap & Test Plan](docs/05-test-plan-and-roadmap.md)

</div>

---

## Why SHIFTGUARD?

Gig workers (delivery partners, cab drivers) earn daily or weekly variable income while fixed obligations—rent, fuel, vehicle EMIs, and household expenses—continue on schedule. Weather disruptions, vehicle breakdowns, and illness can abruptly wipe out earnings.

Conventional expense trackers only describe **past spending**, and loan products typically react **after a shortfall**. **SHIFTGUARD** shifts from reactive borrowing to **proactive financial preparedness**:

- **Quick Ledger (<= 3 taps, < 10s):** Daily income & expense tracking in integer paise (`amount_paise`).
- **14-Day Income Forecast + Weather Risk:** Weekday EWMA baseline (`alpha = 0.3`) blended with cohort priors when history `< 14 days`, adjusted by cached city weather multipliers (`[0.3, 1.0]`) and `p10`/`p90` uncertainty bands.
- **Safety Runway & Loss Estimator:** Real-time days of essential spending covered by savings, plus idle-day income loss estimates.
- **Financial Shock Simulator:** Isolated what-if modeling for bike breakdowns, income drops, unexpected expenses, and illness—without mutating the real ledger.
- **Savings-First Recommendations:** Prioritizes micro-savings and existing buffers before surfacing clearly labelled mock partner credit or trigger-based insurance options.
- **Multilingual AI Assistant (Hindi & English):** De-identified structured-context answers (`<= 120` words) with deterministic fallback templates when the LLM is unavailable.

> [!IMPORTANT]
> **Hackathon MVP Scope & Disclaimers**
> - This MVP uses **synthetic persona data** (`data/synthetic/`) and **mocked partner adapters** for credit, insurance, and OTP authentication.
> - All forecasts are **estimates**, not guaranteed earnings or protection.
> - Credit and insurance suggestions are non-transactional demo outputs; real production use requires regulated partners, legal/compliance review, and explicit user consent.

---

## Architecture Overview

```mermaid
flowchart LR
    PWA["Mobile-First PWA<br/>(React / Tailwind / Recharts / i18n)"] -->|HTTPS JSON /api/v1| GW["FastAPI Gateway"]
    subgraph Backend ["Modular Monolith (backend/app)"]
        GW --> Auth["Auth & Consent"]
        GW --> Ledger["Ledger Service"]
        GW --> Forecast["Forecast Service"]
        GW --> Risk["Risk & Alerts"]
        GW --> Sim["Shock Simulator"]
        GW --> Rec["Recommendation Engine"]
        GW --> Asst["AI Assistant"]
    end
    Forecast --> Weather["Weather Adapter<br/>(Open-Meteo, 3h cache)"]
    Rec --> Partners["Mock Partner Adapters<br/>(Credit / Insurance)"]
    Asst --> LLM["LLM Adapter<br/>(+ Deterministic Fallback)"]
    Backend --> DB[("PostgreSQL / SQLite<br/>(Integer Paise)")]
```

---

## Proposed Technology Stack

| Layer | Choice | Notes |
| --- | --- | --- |
| **Frontend** | React + TypeScript + Tailwind CSS + Recharts (PWA) | Mobile-first, Hindi/English `i18n` (Next.js optional per tech-lead decision) |
| **Backend** | Python FastAPI (REST + async under `/api/v1`) | OpenAPI 3.1 contract, modular domain services |
| **Database** | PostgreSQL (SQLite for local demo) | Integer paise (`amount_paise`), consent gate, cascade deletion |
| **Forecasting** | pandas, NumPy, statsmodels / scikit-learn | EWMA weekday baseline + cohort prior + weather multiplier |
| **Weather** | Open-Meteo API adapter | City-level lookup, 3-hour cache, neutral fallback |
| **AI Assistant** | LLM API adapter (structured JSON context) | PII-stripped prompts, `<= 120` words, deterministic template fallback |
| **Auth (MVP)** | Mock phone OTP + short-lived JWT | Test credentials only; not for production auth |
| **Tooling & CI** | GitHub Actions, pytest, ruff, ESLint | Automated lint, test, and secret-hygiene checks |

---

## Repository Structure

```text
.
├── .github/                  # Issue/PR templates, CI workflow, Dependabot, CODEOWNERS
├── docs/                     # Structured Master Pack v3.0 docs & OpenAPI spec
│   ├── api/openapi.yaml      # /api/v1 OpenAPI 3.1 contract
│   ├── 01-executive-summary-and-brd.md
│   ├── 02-prd-and-requirements.md
│   ├── 03-architecture-and-design.md
│   ├── 04-api-and-database.md
│   └── 05-test-plan-and-roadmap.md
├── backend/                  # FastAPI modular monolith scaffold
│   ├── app/
│   │   ├── api/v1/           # Versioned REST route modules
│   │   ├── services/         # Domain logic (Ledger, Forecast, Risk, Simulator, etc.)
│   │   ├── adapters/         # Weather, LLM, and mocked Credit/Insurance boundaries
│   │   ├── models/           # Relational data models
│   │   ├── schemas/          # Pydantic request/response contracts
│   │   └── core/             # Config, settings, error envelope, security/consent helpers
│   ├── db/schema.sql         # Relational DDL with constraints & indexes
│   └── tests/                # Unit, API contract, and guardrail tests
├── frontend/                 # Mobile-first installable PWA scaffold
│   ├── public/               # PWA manifest & static assets
│   └── src/
│       ├── components/       # UI components
│       ├── pages/            # Screen views (Onboarding, Ledger, Dashboard, Simulator, Assistant)
│       ├── services/         # Typed /api/v1 client
│       ├── i18n/             # Hindi & English localization dictionaries
│       └── types/            # Shared TypeScript API contracts
├── data/
│   └── synthetic/            # Synthetic persona metadata & deterministic data generator
├── .env.example              # Safe environment variable template
├── CONTRIBUTING.md           # Contribution workflow, code style, and PR checklist
├── SECURITY.md               # Security policy & financial-data privacy rules
└── LICENSE                   # MIT License
```

---

## Quickstart (Local Development)

### 1. Clone & configure environment

```bash
git clone https://github.com/workspace-dev-arora/Cr-prototype.git
cd Cr-prototype
cp .env.example .env
```

### 2. Generate synthetic demo fixtures (no external dependencies)

```bash
python data/synthetic/generate_synthetic_data.py
```

### 3. Backend (FastAPI)

```bash
cd backend
python -m venv .venv
# Linux/macOS: source .venv/bin/activate
# Windows PowerShell: .venv\Scripts\Activate.ps1
pip install -r requirements.txt
uvicorn app.main:app --reload --port 8000
```

Run backend tests & linter:

```bash
pytest
ruff check .
```

### 4. Frontend (PWA)

```bash
cd frontend
npm install
npm run dev
```

---

## Pilot Success Targets

| Metric | Target |
| --- | --- |
| Weekly active users / registered users | >= 40% |
| Average Safety Runway improvement (60 days) | +2 days |
| Alert-to-action conversion | >= 15% |
| Rolling 7-day forecast MAPE | <= 20% |

*Targets are pilot goals from the Master Documentation v3.0 draft, not validated real-world outcomes.*

---

## Contributing & Security

- Read [CONTRIBUTING.md](CONTRIBUTING.md) before opening a pull request.
- Review [SECURITY.md](SECURITY.md) for privacy rules (consent gate, PII redaction, secret hygiene) and vulnerability reporting.
- Hackathon Track: **Problem Statement 7 — Cross-Cutting Plays** (Credit, Insurance, Wallet, Payments).
