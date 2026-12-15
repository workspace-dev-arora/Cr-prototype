"""External provider adapter contracts (Weather, LLM, Credit mock, Insurance mock).

All external services sit behind stable interfaces (TR-06, Section 8.4) so MVP
mocks can later be swapped for approved production partners.
"""

from dataclasses import dataclass
from typing import Protocol


@dataclass(frozen=True)
class WeatherSignal:
    """City-level weather forecast payload with provenance."""

    multiplier: float
    status: str  # "live" | "cached" | "fallback_neutral"
    reason: str


class WeatherAdapter(Protocol):
    """Port for fetching city-level weather disruption factors."""

    def get_city_signal(self, city: str, target_date: str) -> WeatherSignal: ...


class PartnerCreditAdapter(Protocol):
    """Port for partner emergency-credit options (mock-only in MVP)."""

    def get_indicative_offer(self, shortfall_paise: int) -> dict[str, object]: ...


class PartnerInsuranceAdapter(Protocol):
    """Port for trigger-based micro-insurance suggestions (mock-only in MVP)."""

    def get_indicative_cover(self, work_type: str, trigger: str) -> dict[str, object]: ...
