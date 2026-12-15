"""Pydantic request and response schemas using integer paise (*_paise)."""

from datetime import date
from typing import Literal

from pydantic import BaseModel, Field


class IncomeEntryCreate(BaseModel):
    """Schema for adding a daily income ledger entry (FR-03, TR-05)."""

    date: date
    amount_paise: int = Field(..., gt=0, description="Positive INR amount in integer paise")
    platform: str = Field(..., min_length=1, max_length=64)
    hours_worked: float | None = Field(default=None, ge=0, le=24)


class ExpenseEntryCreate(BaseModel):
    """Schema for adding a daily expense ledger entry (FR-04, TR-05)."""

    date: date
    amount_paise: int = Field(..., gt=0, description="Positive INR amount in integer paise")
    category: Literal["fuel", "maintenance", "food", "rent", "emi", "medical", "other"]
    note: str | None = Field(default=None, max_length=200)


class ForecastDay(BaseModel):
    """Single day in the 14-day income forecast with p10/p90 bounds (FR-05)."""

    date: date
    expected_paise: int = Field(..., ge=0)
    p10_paise: int = Field(..., ge=0)
    p90_paise: int = Field(..., ge=0)
    weather_factor: float = Field(..., ge=0.3, le=1.0)
    weather_signal_status: Literal["live", "cached", "fallback_neutral"] = "fallback_neutral"
