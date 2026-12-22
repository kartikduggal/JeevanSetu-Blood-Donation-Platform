"""Credential-safe database connectivity endpoint."""

from fastapi import APIRouter, HTTPException
from sqlalchemy import text
from sqlalchemy.exc import SQLAlchemyError

from app.db.session import get_engine
from app.schemas.health import HealthResponse

router = APIRouter(tags=["system"])


@router.get("/health/database", response_model=HealthResponse)
def database_health_check() -> HealthResponse:
    """Verify that SQL can execute without returning connection details."""
    try:
        with get_engine().connect() as connection:
            connection.execute(text("SELECT 1"))
    except (RuntimeError, SQLAlchemyError):
        raise HTTPException(
            status_code=503,
            detail="Database connectivity check failed.",
        ) from None
    return HealthResponse(status="ok")
