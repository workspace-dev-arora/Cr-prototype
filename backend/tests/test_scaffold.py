"""Smoke and core domain unit tests for the SHIFTGUARD backend scaffold."""

from datetime import date

import pytest
from fastapi.testclient import TestClient
from pydantic import ValidationError

from app.main import app
from app.schemas import IncomeEntryCreate
from app.services import (
    calculate_safety_runway_days,
    classify_risk_level,
    redact_direct_pii,
    weather_multiplier,
)

client = TestClient(app)


def test_health_endpoint() -> None:
    response = client.get("/health")
    assert response.status_code == 200
    assert response.json()["status"] == "ok"


def test_api_v1_status() -> None:
    response = client.get("/api/v1/status")
    assert response.status_code == 200
    assert response.json()["currency"] == "INR_PAISE"


def test_income_rejects_non_positive_amount() -> None:
    with pytest.raises(ValidationError):
        IncomeEntryCreate(date=date(2026, 12, 16), amount_paise=0, platform="delivery_demo")


def test_safety_runway_zero_spend_guard() -> None:
    assert calculate_safety_runway_days(1200000, 0) is None
    assert calculate_safety_runway_days(0, 50000) == 0.0
    assert calculate_safety_runway_days(1200000, 200000) == 6.0


def test_risk_classification() -> None:
    assert classify_risk_level(2.5, 0, 500000) == "high"
    assert classify_risk_level(5.0, 100000, 500000) == "medium"
    assert classify_risk_level(10.0, 0, 500000) == "low"


def test_weather_multiplier_and_fallback() -> None:
    assert weather_multiplier(80.0, 2.0, 30.0) == 0.5
    assert weather_multiplier(10.0, 0.0, 44.0) == 0.7
    assert weather_multiplier(None, None, None) == 1.0


def test_pii_redaction() -> None:
    cleaned = redact_direct_pii("Ravi phone +91 9876543210 balance check", user_name="Ravi")
    assert "Ravi" not in cleaned
    assert "9876543210" not in cleaned
    assert "[WORKER]" in cleaned
    assert "[REDACTED_PHONE]" in cleaned
