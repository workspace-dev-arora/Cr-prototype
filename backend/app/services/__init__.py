"""Core pure domain helpers for Risk, Weather heuristic, and Assistant PII guardrails."""

import re
from typing import Literal

_PHONE_PATTERN = re.compile(r"(?:\+?\d[\d\s-]{7,}\d)")


def calculate_safety_runway_days(
    savings_balance_paise: int,
    daily_essential_spend_paise: float,
) -> float | None:
    """Calculate Safety Runway in days; return None instead of dividing by zero (FR-07)."""
    if daily_essential_spend_paise <= 0:
        return None
    if savings_balance_paise <= 0:
        return 0.0
    return round(savings_balance_paise / daily_essential_spend_paise, 1)


def classify_risk_level(
    runway_days: float | None,
    shortfall_paise: int,
    savings_balance_paise: int,
    high_threshold_days: float = 3.0,
    medium_threshold_days: float = 7.0,
) -> Literal["low", "medium", "high"]:
    """Classify risk per TDD Section 5.3 using configurable runway thresholds."""
    if runway_days is not None and runway_days < high_threshold_days:
        return "high"
    if savings_balance_paise > 0 and shortfall_paise > 0.5 * savings_balance_paise:
        return "high"
    if savings_balance_paise == 0 and shortfall_paise > 0:
        return "high"
    if runway_days is not None and runway_days <= medium_threshold_days:
        return "medium"
    return "low"


def weather_multiplier(
    rain_probability_pct: float | None,
    precipitation_mm: float | None,
    heat_index_c: float | None,
) -> float:
    """Heuristic weather multiplier in [0.3, 1.0] with neutral fallback (TDD Section 5.2)."""
    if rain_probability_pct is None and precipitation_mm is None and heat_index_c is None:
        return 1.0
    if (rain_probability_pct is not None and rain_probability_pct > 70) or (
        precipitation_mm is not None and precipitation_mm > 10
    ):
        return 0.5
    if heat_index_c is not None and heat_index_c > 42:
        return 0.7
    return 1.0


def redact_direct_pii(text: str, user_name: str | None = None) -> str:
    """Strip direct identifiers before external LLM calls (TR-04, TC-014)."""
    redacted = _PHONE_PATTERN.sub("[REDACTED_PHONE]", text)
    if user_name and user_name.strip():
        redacted = re.sub(re.escape(user_name.strip()), "[WORKER]", redacted, flags=re.IGNORECASE)
    return redacted
