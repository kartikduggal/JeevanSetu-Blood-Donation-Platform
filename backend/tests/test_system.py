"""Smoke tests for initial system endpoints and database connectivity checks."""

import os

import pytest
from fastapi.testclient import TestClient
from sqlalchemy import create_engine

# A harmless placeholder makes endpoint smoke tests independent of any local .env.
os.environ.setdefault(
    "DATABASE_URL",
    "mysql+pymysql://test_user:test_password@127.0.0.1:3306/test_database",
)

from app.api.v1.endpoints import database_health  # noqa: E402
from app.main import app  # noqa: E402

client = TestClient(app)


def test_health_check() -> None:
    response = client.get("/health")
    assert response.status_code == 200
    assert response.json() == {"status": "ok"}


def test_api_version() -> None:
    response = client.get("/api/v1/version")
    assert response.status_code == 200
    assert response.json() == {"name": "Rakt Milan API", "version": "v1"}


@pytest.mark.parametrize(
    "origin",
    ["http://localhost:5173", "http://127.0.0.1:5173", "https://kartikduggal.github.io"],
)
def test_cors_allows_configured_frontend_origins(origin: str) -> None:
    response = client.get("/health", headers={"Origin": origin})
    assert response.status_code == 200
    assert response.headers["access-control-allow-origin"] == origin


def test_mysql_pymysql_driver_is_available() -> None:
    engine = create_engine(
        "mysql+pymysql://test_user:test_password@127.0.0.1:3306/test_database"
    )
    assert engine.dialect.name == "mysql"
    assert engine.dialect.driver == "pymysql"
    engine.dispose()


def test_database_health_check_returns_ok(monkeypatch: pytest.MonkeyPatch) -> None:
    engine = create_engine("sqlite://")
    monkeypatch.setattr(database_health, "get_engine", lambda: engine)

    response = client.get("/api/v1/health/database")

    assert response.status_code == 200
    assert response.json() == {"status": "ok"}
    engine.dispose()


def test_database_health_check_hides_connection_error(monkeypatch: pytest.MonkeyPatch) -> None:
    def unavailable_engine() -> None:
        raise RuntimeError("mysql+pymysql://user:example-secret@db/hidden")

    monkeypatch.setattr(database_health, "get_engine", unavailable_engine)

    response = client.get("/api/v1/health/database")

    assert response.status_code == 503
    assert response.json() == {"detail": "Database connectivity check failed."}
    assert "example-secret" not in response.text
