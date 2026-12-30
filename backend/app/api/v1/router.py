"""Version 1 route composition."""

from fastapi import APIRouter

from app.api.v1.endpoints.blood_requests import centre_router, router as requests_router
from app.api.v1.endpoints.database_health import router as database_health_router
from app.api.v1.endpoints.version import router as version_router

api_router = APIRouter()
api_router.include_router(version_router)
api_router.include_router(database_health_router)
api_router.include_router(requests_router)
api_router.include_router(centre_router)
