"""Version 1 API router assembling domain endpoints under /api/v1."""

from fastapi import APIRouter

api_router = APIRouter()


@api_router.get("/status", tags=["Health"])
def api_status() -> dict[str, str]:
    """Return MVP mode metadata and safety notice."""
    return {
        "api_version": "v1",
        "mode": "hackathon_mvp_scaffold",
        "currency": "INR_PAISE",
        "disclaimer": "Forecasts are estimates; partner credit/insurance options are mocked.",
    }
