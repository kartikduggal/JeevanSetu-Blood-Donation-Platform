"""Version 1 route composition."""

from fastapi import APIRouter

from app.api.v1.endpoints.version import router as version_router

api_router = APIRouter()
api_router.include_router(version_router)
