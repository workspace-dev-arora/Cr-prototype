# Security & Privacy Policy

## Supported Scope

This repository currently hosts the **SHIFTGUARD Hackathon MVP** scaffold. It is designed strictly for **synthetic demo data** and **mocked partner adapters** (OTP, credit, insurance). Do not deploy this MVP directly with real user financial data without completing the security, privacy, and legal/regulatory gates in [docs/05-test-plan-and-roadmap.md](docs/05-test-plan-and-roadmap.md).

## Mandatory Security Controls

Contributors must uphold the following controls across all PRs:

1. **Secrets Hygiene:** Never commit API keys, JWT secrets, database URLs with credentials, or `.env` files. Use `.env.example` for documentation.
2. **Consent Gate (`FR-02`):** Block financial data processing until an explicit active consent record exists for the user.
3. **User Isolation (`NFR-09`):** Enforce `user_id` scoping on every database query and API endpoint; never expose another user's records (avoid IDOR).
4. **PII Redaction (`TR-04`, `TC-014`):** Strip direct personal identifiers (name, phone number) before calling external LLM providers, and mask sensitive fields in application logs.
5. **Data Deletion (`DELETE /api/v1/users/me`):** Account deletion must cascade-remove or anonymise all user-linked records (profile, consent, ledger, savings, forecasts, alerts, scenarios, recommendations).
6. **Rate Limiting:** Apply rate limits to authentication (`/auth/otp`) and AI assistant (`/assistant`) endpoints.

## Reporting a Vulnerability

If you discover a security or privacy vulnerability in this repository:

- **Do not** open a public GitHub issue with exploit details or sensitive payloads.
- Report it privately to the repository maintainers (`@workspace-dev-arora`) via GitHub Security Advisories (**Security -> Advisories -> Report a vulnerability**) or direct maintainer contact.
- Include steps to reproduce, affected files/endpoints, and potential impact. We will acknowledge receipt and coordinate remediation promptly.
