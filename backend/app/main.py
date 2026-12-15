"""FastAPI application entrypoint for SHIFTGUARD."""

from fastapi import FastAPI

from app.api.v1.router import api_router
from app.core.config import settings

app = FastAPI(
    title=settings.app_name,
    version="0.1.0",
    description=(
        "AI-Powered Financial Safety Net for Gig Workers. "
        "MVP uses synthetic data and mocked partner adapters."
    ),
    openapi_url=f"{settings.api_v1_prefix}/openapi.json",
    docs_url="/docs",
)


@app.get("/health", tags=["Health"])
def health_check() -> dict[str, str]:
    """Liveness probe for local dev, CI, and container deployments."""
    return {"status": "ok", "service": settings.app_name}


app.include_router(api_router, prefix=settings.api_v1_prefix)
