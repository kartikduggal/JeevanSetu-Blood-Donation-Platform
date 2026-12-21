"""Smoke tests for initial system endpoints."""

import pytest
from fastapi.testclient import TestClient

from app.main import app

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
