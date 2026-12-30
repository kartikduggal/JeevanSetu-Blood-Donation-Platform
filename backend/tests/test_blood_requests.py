"""The blood request flow, run against an in-memory database."""

import os

import pytest
from fastapi.testclient import TestClient
from sqlalchemy import create_engine, select
from sqlalchemy.orm import Session
from sqlalchemy.pool import StaticPool

os.environ.setdefault(
    "DATABASE_URL",
    "mysql+pymysql://test_user:test_password@127.0.0.1:3306/test_database",
)

from app.core.config import get_settings  # noqa: E402
from app.db.base import Base  # noqa: E402
from app.db.session import get_db  # noqa: E402
from app.main import app  # noqa: E402
from app.models import BloodRequest  # noqa: E402

STAFF = {"X-Staff-Code": "test-desk-code"}
VALID = {
    "patient_group": "O−",
    "component": "Red cells",
    "units": 2,
    "urgency": "Critical (within 6 hours)",
    "hospital": "Example Hospital",
    "city": "New Delhi",
    "needed_by": "2027-01-08T15:30:00+05:30",
    "contact_name": "Test Family",
    "contact_phone": "+91 90000 00000",
}


@pytest.fixture
def engine():
    engine = create_engine(
        "sqlite://", connect_args={"check_same_thread": False}, poolclass=StaticPool
    )
    Base.metadata.create_all(engine)
    yield engine
    engine.dispose()


@pytest.fixture
def client(engine, monkeypatch):
    def test_db():
        with Session(engine) as session:
            yield session

    monkeypatch.setattr(get_settings(), "staff_access_code", STAFF["X-Staff-Code"])
    app.dependency_overrides[get_db] = test_db
    yield TestClient(app)
    app.dependency_overrides.clear()


def post(client, **changes):
    response = client.post("/api/v1/requests", json=VALID | changes)
    assert response.status_code == 201, response.text
    return response.json()


def move(client, reference, stage):
    return client.post(
        f"/api/v1/centre/requests/{reference}/stage", json={"to": stage}, headers=STAFF
    )


def track(client, created):
    return client.get(
        f"/api/v1/requests/{created['reference']}",
        headers={"X-Tracking-Key": created["tracking_key"]},
    )


def test_request_travels_from_family_to_centre_and_back(client):
    created = post(client)
    assert created["stage"] == "Submitted"
    assert created["needed_by"] == "2027-01-08T10:00:00+00:00"

    listed = client.get("/api/v1/centre/requests", headers=STAFF).json()
    assert [r["reference"] for r in listed] == [created["reference"]]
    assert listed[0]["contact_phone"] == VALID["contact_phone"]

    stages = ["Confirmed", "Donors contacted", "Donor accepted", "Screened", "Fulfilled"]
    for stage in stages:
        assert move(client, created["reference"], stage).status_code == 200

    seen = track(client, created).json()
    assert seen["stage"] == "Fulfilled"
    assert [e["stage"] for e in seen["events"]] == ["Submitted", *stages]


def test_donors_cannot_be_contacted_before_confirmation(client):
    created = post(client)
    assert move(client, created["reference"], "Donors contacted").status_code == 409
    assert track(client, created).json()["stage"] == "Submitted"


def test_the_same_step_cannot_be_applied_twice(client):
    created = post(client)
    assert move(client, created["reference"], "Confirmed").status_code == 200
    assert move(client, created["reference"], "Confirmed").status_code == 409


def test_failed_screening_returns_to_contacting_donors(client):
    reference = post(client)["reference"]
    for stage in ["Confirmed", "Donors contacted", "Donor accepted", "Donors contacted"]:
        assert move(client, reference, stage).status_code == 200


def test_tracking_needs_the_key_and_hides_contact_details(client, engine):
    created = post(client)
    seen = track(client, created)
    assert "contact_name" not in seen.json()
    assert "contact_phone" not in seen.json()

    wrong = client.get(
        f"/api/v1/requests/{created['reference']}", headers={"X-Tracking-Key": "wrong"}
    )
    assert wrong.status_code == 404
    with Session(engine) as db:
        saved = db.scalar(select(BloodRequest))
        assert saved.tracking_key_hash != created["tracking_key"]


def test_family_can_cancel_once(client):
    created = post(client)
    url = f"/api/v1/requests/{created['reference']}/cancel"
    key = {"X-Tracking-Key": created["tracking_key"]}
    assert client.post(url, headers={"X-Tracking-Key": "wrong"}).status_code == 404
    assert client.post(url, headers=key).json()["stage"] == "Cancelled"
    assert client.post(url, headers=key).status_code == 409
    assert move(client, created["reference"], "Confirmed").status_code == 409


def test_centre_desk_needs_the_access_code(client, monkeypatch):
    url = "/api/v1/centre/requests"
    assert client.get(url).status_code == 401
    assert client.get(url, headers={"X-Staff-Code": "wrong"}).status_code == 401
    monkeypatch.setattr(get_settings(), "staff_access_code", "")
    assert client.get(url, headers={"X-Staff-Code": ""}).status_code == 503


@pytest.mark.parametrize(
    "bad",
    [
        {"patient_group": "C+"},
        {"units": 0},
        {"units": 21},
        {"hospital": "  "},
        {"contact_phone": "call me"},
    ],
)
def test_invalid_requests_are_refused(client, bad):
    assert client.post("/api/v1/requests", json=VALID | bad).status_code == 422


def test_keyboard_hyphen_blood_group_is_accepted(client):
    assert post(client, patient_group="AB-")["patient_group"] == "AB−"
