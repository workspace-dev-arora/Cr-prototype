# SHIFTGUARD Master Documentation Index

> **Version:** 3.0 | **Date:** 16 December 2026 | **Status:** Draft for team review  
> **Hackathon Track:** Problem Statement 7 — Cross-Cutting Plays (Credit, Insurance, Wallet, Payments)  
> **Primary Product Promise:** Predict income shocks early and help gig workers prepare before a crisis.

## Document Control

| Field | Value |
| --- | --- |
| **Product** | SHIFTGUARD |
| **Document Set** | Integrated Master Product & Engineering Documentation |
| **Version** | 3.0 |
| **Status** | Draft for team review; implementation proposals require team confirmation |
| **Primary Users** | Gig workers, initially delivery partners and cab drivers |
| **MVP Integration Mode** | Synthetic data and mocked partner APIs |

## Documentation Map

| File | Covers (from Master Pack v3.0) |
| --- | --- |
| [01-executive-summary-and-brd.md](01-executive-summary-and-brd.md) | Part 01 Executive Summary, Part 02 BRD (Objectives, Stakeholders, Business Model Hypotheses, Scope, Risks) |
| [02-prd-and-requirements.md](02-prd-and-requirements.md) | Part 03 PRD (Personas, Features F1–F13, User Journeys, User Stories), Part 06 FRS (`FR-01`–`FR-15`, Business Rules, Edge Cases), Part 07 SRS (`NFR-01`–`NFR-09`, Acceptance Gates) |
| [03-architecture-and-design.md](03-architecture-and-design.md) | Part 04 TRD, Part 05 TDD (Forecast, Risk, Simulator, Recommendations, Assistant, Security), Part 08 HLD, Part 09 LLD |
| [04-api-and-database.md](04-api-and-database.md) | Part 10 API Documentation (`/api/v1`), Part 11 Database Schema, ERD & Data Deletion |
| [05-test-plan-and-roadmap.md](05-test-plan-and-roadmap.md) | Part 12 Test Plan (`TC-001`–`TC-015`), Part 13 Roadmap, Part 14 Traceability, Risks, Open Decisions, Glossary, Appendices A & B |
| [api/openapi.yaml](api/openapi.yaml) | Machine-readable OpenAPI 3.1 contract for `/api/v1` |

## Reading & Delivery Sequence

- **Decision sequence:** `BRD -> PRD -> TRD -> TDD`
- **Specification & testing:** `FRS` and `SRS` translate product intent into testable functional and non-functional requirements.
- **Implementation:** `HLD`, `LLD`, `API` (`openapi.yaml`), and `Database` ([`backend/db/schema.sql`](../backend/db/schema.sql)) define module boundaries and contracts.
- **Note:** Proposed defaults, error codes, constraints, and schema choices marked as team-confirmation items in Section 14.3 remain subject to team sign-off.
