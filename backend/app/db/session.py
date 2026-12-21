"""Lazy PostgreSQL engine and request-scoped SQLAlchemy session dependency."""

from collections.abc import Generator
from functools import lru_cache

from sqlalchemy import create_engine
from sqlalchemy.engine import Engine
from sqlalchemy.orm import Session, sessionmaker

from app.core.config import get_settings


@lru_cache

def get_engine() -> Engine:
    database_url = get_settings().database_url
    if not database_url:
        raise RuntimeError("DATABASE_URL must be set before database operations can run.")
    return create_engine(database_url, pool_pre_ping=True)


SessionLocal = sessionmaker(autoflush=False, autocommit=False, class_=Session)


def get_db() -> Generator[Session, None, None]:
    """Yield one session per request and always close it afterwards."""
    with SessionLocal(bind=get_engine()) as session:
        yield session
