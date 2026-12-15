## Summary

<!-- Briefly describe what this PR changes and which PRD/FRS IDs (e.g., F3, FR-05, TC-004) it addresses. -->

## Type of Change

- [ ] Feature (`feat`)
- [ ] Bug fix (`fix`)
- [ ] Documentation / Schema (`docs`)
- [ ] Refactor / Chore (`refactor` / `chore`)

## SHIFTGUARD Safety & Quality Checklist

- [ ] **No Secrets / No Real PII:** No `.env`, API keys, or real user financial data committed.
- [ ] **Monetary Convention:** All INR values use integer paise (`*_paise`) consistently.
- [ ] **Consent & Isolation:** Financial endpoints verify active consent and `user_id` ownership.
- [ ] **Simulation Purity:** Simulator endpoints do not mutate the real ledger or savings balance.
- [ ] **Mock Labelling & Guardrails:** Credit/insurance outputs are clearly marked as demo mocks; assistant responses strip PII, stay <= 120 words, and include an estimate disclaimer.
- [ ] **Tests & Lint:** `pytest`, `ruff check`, and frontend checks pass locally.

## Testing Evidence

<!-- Paste command output or describe test cases verified (e.g., TC-001 through TC-015). -->
