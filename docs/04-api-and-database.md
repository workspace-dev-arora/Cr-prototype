# 04. API Documentation & Database Schema

## REST API Contract (`/api/v1`)

All endpoints live under `/api/v1`. Authenticated routes require a Bearer JWT token (except `POST /auth/otp` and `GET /health`). Full OpenAPI 3.1 specification: [api/openapi.yaml](api/openapi.yaml).

### Endpoint Catalogue

| Method | Endpoint | Purpose | Auth |
| --- | --- | --- | --- |
| `POST` | `/auth/otp` | Request or verify mock OTP | No / mock |
| `POST` | `/users` | Create profile and record explicit consent | Session / bootstrap |
| `DELETE` | `/users/me` | Delete account and all user-linked data | Yes |
| `POST` | `/income` | Add daily income entry | Yes |
| `GET` | `/income` | List income entries | Yes |
| `POST` | `/expenses` | Add expense entry | Yes |
| `GET` | `/expenses` | List expense entries | Yes |
| `GET` | `/dashboard` | Runway, risk level, shortfall, 14-day forecast, active alerts | Yes |
| `GET` | `/forecast` | 14-day forecast series with `p10`/`p90` and weather factor | Yes |
| `POST` | `/simulate` | Run isolated shock simulation | Yes |
| `GET` | `/recommendations` | Ranked savings-first & mock partner recommendations | Yes |
| `POST` | `/assistant` | Ask a question; get localized, bounded answer | Yes |
| `GET` | `/alerts` | List active/historical alerts | Yes |

### API Conventions

- Use ISO-8601 dates (`YYYY-MM-DD`) and UTC timestamps; document timezone (`Asia/Kolkata`) assumptions for daily aggregation.
- Use integer paise (`amount_paise`, `balance_paise`, `expected_paise`, etc.) for all INR monetary fields.
- Paginate ledger and alert list endpoints before production scale.
- Use idempotency keys (`Idempotency-Key` header) for retryable create operations where duplicate submissions are possible.
- Scope every query to the authenticated `user_id`.

### Standard Error Response

```json
{
  "error": {
    "code": "VALIDATION_ERROR",
    "message": "amount_paise must be greater than zero",
    "field": "amount_paise",
    "correlation_id": "req_demo_123"
  }
}
```

| Error Class | HTTP Status |
| --- | --- |
| Validation error | `422` (with `field` and `message`) |
| Unauthenticated | `401` |
| Forbidden / ownership failure | `403` or `404` |
| Consent missing | `403` (consent required before financial processing) |
| Rate limit | `429` (with retry guidance) |
| Unexpected server error | `500` (with `correlation_id`, no stack traces/PII) |

---

## Database Schema & ERD

Executable SQL DDL is maintained at [`backend/db/schema.sql`](../backend/db/schema.sql).

### Entity Relationship Diagram

```mermaid
erDiagram
    users ||--o{ consent_records : grants
    users ||--o{ income_entries : logs
    users ||--o{ expense_entries : logs
    users ||--|| savings_accounts : owns
    users ||--o{ forecasts : receives
    users ||--o{ alerts : receives
    users ||--o{ scenarios : runs
    users ||--o{ recommendations : receives

    users {
        text id PK
        text name
        text phone UK
        text city
        text work_type
        text language
        integer fixed_monthly_cost_paise
        timestamp created_at
        timestamp updated_at
    }
    consent_records {
        text id PK
        text user_id FK
        text purpose
        text policy_version
        timestamp granted_at
        timestamp revoked_at
    }
    income_entries {
        text id PK
        text user_id FK
        date entry_date
        integer amount_paise
        text platform
        real hours_worked
        timestamp created_at
    }
    expense_entries {
        text id PK
        text user_id FK
        date entry_date
        integer amount_paise
        text category
        text note
        timestamp created_at
    }
    savings_accounts {
        text id PK
        text user_id FK
        integer balance_paise
        integer target_paise
        timestamp updated_at
    }
    forecasts {
        text id PK
        text user_id FK
        timestamp generated_at
        date forecast_date
        integer expected_paise
        integer p10_paise
        integer p90_paise
        real weather_factor
        text model_version
    }
    alerts {
        text id PK
        text user_id FK
        text type
        text severity
        integer expected_loss_paise
        text reason
        text status
        timestamp created_at
    }
    scenarios {
        text id PK
        text user_id FK
        text type
        text params_json
        text result_json
        timestamp created_at
    }
    recommendations {
        text id PK
        text user_id FK
        text kind
        text payload_json
        text status
        timestamp created_at
    }
```

### Key Indexes & Constraints

- Foreign keys reference `users(id)` with `ON DELETE CASCADE` for clean account deletion (`DELETE /api/v1/users/me`).
- `income_entries(user_id, entry_date DESC)` and `expense_entries(user_id, entry_date DESC)` for dashboard aggregation.
- `forecasts(user_id, forecast_date)` and `alerts(user_id, status, created_at DESC)`.
- Check constraints enforce positive monetary amounts (`amount_paise > 0`), valid enum values, and forecast interval ordering (`p10_paise <= expected_paise <= p90_paise`).
