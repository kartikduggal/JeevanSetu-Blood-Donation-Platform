"""Version 1 route composition."""

from fastapi import APIRouter

from app.api.v1.endpoints.database_health import router as database_health_router
from app.api.v1.endpoints.version import router as version_router

api_router = APIRouter()
api_router.include_router(version_router)
api_router.include_router(database_health_router)
