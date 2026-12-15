-- =============================================================================
-- SHIFTGUARD Relational Database Schema (MVP DDL)
-- Compatible with SQLite (local demo) and PostgreSQL (shared/pilot)
-- Monetary convention: ALL INR amounts stored as INTEGER paise (*_paise).
-- =============================================================================

CREATE TABLE IF NOT EXISTS users (
    id TEXT PRIMARY KEY,
    name TEXT NOT NULL,
    phone TEXT UNIQUE,
    city TEXT NOT NULL,
    work_type TEXT NOT NULL CHECK (work_type IN ('delivery', 'cab', 'other')),
    language TEXT NOT NULL DEFAULT 'hi' CHECK (language IN ('en', 'hi')),
    fixed_monthly_cost_paise INTEGER NOT NULL DEFAULT 0 CHECK (fixed_monthly_cost_paise >= 0),
    created_at TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP,
    updated_at TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP
);

CREATE TABLE IF NOT EXISTS consent_records (
    id TEXT PRIMARY KEY,
    user_id TEXT NOT NULL REFERENCES users(id) ON DELETE CASCADE,
    purpose TEXT NOT NULL,
    policy_version TEXT NOT NULL,
    granted_at TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP,
    revoked_at TIMESTAMP NULL
);

CREATE TABLE IF NOT EXISTS income_entries (
    id TEXT PRIMARY KEY,
    user_id TEXT NOT NULL REFERENCES users(id) ON DELETE CASCADE,
    entry_date DATE NOT NULL,
    amount_paise INTEGER NOT NULL CHECK (amount_paise > 0),
    platform TEXT NOT NULL,
    hours_worked REAL NULL CHECK (hours_worked IS NULL OR (hours_worked >= 0 AND hours_worked <= 24)),
    created_at TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP
);

CREATE TABLE IF NOT EXISTS expense_entries (
    id TEXT PRIMARY KEY,
    user_id TEXT NOT NULL REFERENCES users(id) ON DELETE CASCADE,
    entry_date DATE NOT NULL,
    amount_paise INTEGER NOT NULL CHECK (amount_paise > 0),
    category TEXT NOT NULL CHECK (category IN ('fuel', 'maintenance', 'food', 'rent', 'emi', 'medical', 'other')),
    note TEXT NULL,
    created_at TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP
);

CREATE TABLE IF NOT EXISTS savings_accounts (
    id TEXT PRIMARY KEY,
    user_id TEXT NOT NULL UNIQUE REFERENCES users(id) ON DELETE CASCADE,
    balance_paise INTEGER NOT NULL DEFAULT 0 CHECK (balance_paise >= 0),
    target_paise INTEGER NOT NULL DEFAULT 0 CHECK (target_paise >= 0),
    updated_at TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP
);

CREATE TABLE IF NOT EXISTS forecasts (
    id TEXT PRIMARY KEY,
    user_id TEXT NOT NULL REFERENCES users(id) ON DELETE CASCADE,
    generated_at TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP,
    forecast_date DATE NOT NULL,
    expected_paise INTEGER NOT NULL CHECK (expected_paise >= 0),
    p10_paise INTEGER NOT NULL CHECK (p10_paise >= 0),
    p90_paise INTEGER NOT NULL CHECK (p90_paise >= 0),
    weather_factor REAL NOT NULL CHECK (weather_factor >= 0.3 AND weather_factor <= 1.0),
    model_version TEXT NOT NULL,
    CHECK (p10_paise <= expected_paise AND expected_paise <= p90_paise)
);

CREATE TABLE IF NOT EXISTS alerts (
    id TEXT PRIMARY KEY,
    user_id TEXT NOT NULL REFERENCES users(id) ON DELETE CASCADE,
    type TEXT NOT NULL,
    severity TEXT NOT NULL CHECK (severity IN ('low', 'medium', 'high')),
    expected_loss_paise INTEGER NOT NULL DEFAULT 0 CHECK (expected_loss_paise >= 0),
    reason TEXT NOT NULL,
    status TEXT NOT NULL DEFAULT 'active' CHECK (status IN ('active', 'viewed', 'dismissed', 'actioned')),
    created_at TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP
);

CREATE TABLE IF NOT EXISTS scenarios (
    id TEXT PRIMARY KEY,
    user_id TEXT NOT NULL REFERENCES users(id) ON DELETE CASCADE,
    type TEXT NOT NULL CHECK (type IN ('bike_breakdown', 'income_drop', 'unexpected_expense', 'illness')),
    params_json TEXT NOT NULL,
    result_json TEXT NOT NULL,
    created_at TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP
);

CREATE TABLE IF NOT EXISTS recommendations (
    id TEXT PRIMARY KEY,
    user_id TEXT NOT NULL REFERENCES users(id) ON DELETE CASCADE,
    kind TEXT NOT NULL CHECK (kind IN ('save', 'credit', 'insurance')),
    payload_json TEXT NOT NULL,
    status TEXT NOT NULL DEFAULT 'pending' CHECK (status IN ('pending', 'accepted', 'dismissed')),
    created_at TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP
);

-- Indexes per Section 11.3
CREATE INDEX IF NOT EXISTS idx_consent_user ON consent_records(user_id, revoked_at);
CREATE INDEX IF NOT EXISTS idx_income_user_date ON income_entries(user_id, entry_date DESC);
CREATE INDEX IF NOT EXISTS idx_expense_user_date ON expense_entries(user_id, entry_date DESC);
CREATE INDEX IF NOT EXISTS idx_forecasts_user_date ON forecasts(user_id, forecast_date);
CREATE INDEX IF NOT EXISTS idx_alerts_user_status_date ON alerts(user_id, status, created_at DESC);
