# Contributing to SHIFTGUARD

Thank you for contributing to **SHIFTGUARD**! This project builds an AI-powered financial safety net for gig workers, following the **SHIFTGUARD Master Documentation v3.0**.

## Ground Rules & MVP Boundaries

Before writing code, please keep these core product & engineering rules in mind:

1. **Synthetic Data Only (MVP):** Do not commit or test with real user financial records, Aadhaar/PAN numbers, or live bank/UPI credentials.
2. **Integer Paise Convention:** All INR monetary values in backend models, schemas, APIs, and database tables must use integer paise (`amount_paise`, `balance_paise`, etc.).
3. **Consent & User Isolation:** Every financial endpoint must enforce explicit consent state and `user_id` ownership scoping.
4. **No PII in Prompts or Logs:** Strip direct identifiers (name, phone) before LLM calls and mask sensitive fields in structured logs.
5. **Savings-First & Mock Labelling:** Never surface credit as the default recommendation when savings cover the modeled shortfall. Partner credit/insurance offers must be clearly labelled as non-transactional demo mocks in the MVP.
6. **Simulation Isolation:** Shock simulations (`POST /api/v1/simulate`) must never mutate the real ledger or savings balance.

## Development Workflow

1. Create a branch from `main`:
   - `feat/<short-description>` (new feature)
   - `fix/<short-description>` (bug fix)
   - `docs/<short-description>` (documentation updates)
2. Keep pull requests focused and small (vertical slices are preferred).
3. Use [Conventional Commits](https://www.conventionalcommits.org/) for commit messages:
   - `feat(forecast): add weather multiplier fallback`
   - `fix(ledger): reject non-positive amount_paise`
   - `docs(api): document assistant disclaimer field`
4. Run checks locally before pushing:
   - **Backend:** `cd backend && pytest && ruff check .`
   - **Frontend:** `cd frontend && npm run lint && npm run build`
5. Fill out the [Pull Request Template](.github/PULL_REQUEST_TEMPLATE.md).

## Open Team Decisions

Several stack and threshold items in [Section 14.3 of the Master Documentation](docs/05-test-plan-and-roadmap.md#assumptions-and-open-decisions) are flagged for team confirmation (e.g. React/Vite vs Next.js, PostgreSQL vs SQLite for demo, weather heuristic calibration). Discuss changes in GitHub Issues before altering core contracts.
