"""Domain models. Importing them here registers their tables with Alembic."""

from app.models.blood_request import BloodRequest, RequestEvent

__all__ = ["BloodRequest", "RequestEvent"]
