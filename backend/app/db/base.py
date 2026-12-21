"""Base class used by future SQLAlchemy models and Alembic metadata."""

from sqlalchemy.orm import DeclarativeBase


class Base(DeclarativeBase):
    pass
