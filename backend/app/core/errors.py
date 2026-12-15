"""Standard API error schema and helper constructors (Section 10.3)."""

import uuid

from pydantic import BaseModel


class ErrorDetail(BaseModel):
    """Structured error body without stack traces or sensitive fields."""

    code: str
    message: str
    field: str | None = None
    correlation_id: str


class ErrorResponse(BaseModel):
    """Envelope returned on 4xx/5xx API errors."""

    error: ErrorDetail


def build_error_response(
    code: str,
    message: str,
    field: str | None = None,
    correlation_id: str | None = None,
) -> ErrorResponse:
    """Create a standard ErrorResponse with a generated correlation ID if omitted."""
    return ErrorResponse(
        error=ErrorDetail(
            code=code,
            message=message,
            field=field,
            correlation_id=correlation_id or f"req_{uuid.uuid4().hex[:12]}",
        )
    )
