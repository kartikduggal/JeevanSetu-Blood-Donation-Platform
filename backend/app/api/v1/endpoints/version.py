"""API identity endpoint."""

from fastapi import APIRouter

from app.core.config import get_settings
from app.schemas.health import VersionResponse

router = APIRouter(tags=["system"])


@router.get("/version", response_model=VersionResponse)
def get_version() -> VersionResponse:
    settings = get_settings()
    return VersionResponse(name=settings.app_name, version="v1")
