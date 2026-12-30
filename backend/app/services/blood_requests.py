"""Business rules for blood requests."""

import hashlib
import hmac
import secrets
from datetime import timezone

from sqlalchemy import select
from sqlalchemy.orm import Session, selectinload

from app.models import BloodRequest, RequestEvent
from app.schemas.blood_request import RequestCreate

# No I, L, O, 0 or 1, so a reference can be read out over the phone.
REFERENCE_ALPHABET = "ABCDEFGHJKMNPQRSTUVWXYZ23456789"

# Donors can only be contacted after a blood centre has confirmed the request.
# The two backward steps cover a donor who withdraws or does not pass screening.
CENTRE_TRANSITIONS: dict[str, list[str]] = {
    "Submitted": ["Confirmed", "Rejected"],
    "Confirmed": ["Donors contacted", "Fulfilled"],
    "Donors contacted": ["Donor accepted"],
    "Donor accepted": ["Screened", "Donors contacted"],
    "Screened": ["Fulfilled", "Donors contacted"],
}
CLOSED_STAGES = {"Fulfilled", "Rejected", "Cancelled"}


class StageNotAllowed(Exception):
    pass


def _hash(key: str) -> str:
    return hashlib.sha256(key.encode()).hexdigest()


def next_stages(stage: str) -> list[str]:
    return CENTRE_TRANSITIONS.get(stage, [])


def create_request(db: Session, data: RequestCreate) -> tuple[BloodRequest, str]:
    values = data.model_dump()
    needed_by = values["needed_by"]
    if needed_by is not None and needed_by.tzinfo is not None:
        values["needed_by"] = needed_by.astimezone(timezone.utc).replace(tzinfo=None)

    tracking_key = secrets.token_urlsafe(24)
    request = BloodRequest(
        **values,
        reference="RM-" + "".join(secrets.choice(REFERENCE_ALPHABET) for _ in range(6)),
        tracking_key_hash=_hash(tracking_key),
        stage="Submitted",
        events=[RequestEvent(stage="Submitted", actor="requester")],
    )
    db.add(request)
    db.commit()
    return request, tracking_key


def list_requests(db: Session, limit: int = 100) -> list[BloodRequest]:
    query = (
        select(BloodRequest)
        .options(selectinload(BloodRequest.events))
        .order_by(BloodRequest.id.desc())
        .limit(limit)
    )
    return list(db.scalars(query))


def find_request(
    db: Session, reference: str, *, for_update: bool = False
) -> BloodRequest | None:
    query = select(BloodRequest).where(BloodRequest.reference == reference)
    if for_update:
        # Two staff members pressing a button together must not both succeed.
        query = query.with_for_update()
    return db.scalar(query)


def key_matches(request: BloodRequest, tracking_key: str) -> bool:
    return hmac.compare_digest(request.tracking_key_hash, _hash(tracking_key))


def _move(db: Session, request: BloodRequest, stage: str, actor: str) -> BloodRequest:
    request.stage = stage
    request.events.append(RequestEvent(stage=stage, actor=actor))
    db.commit()
    return request


def move_by_centre(db: Session, request: BloodRequest, stage: str) -> BloodRequest:
    if stage not in next_stages(request.stage):
        raise StageNotAllowed(f"A request cannot move from {request.stage} to {stage}.")
    return _move(db, request, stage, "centre")


def cancel_by_requester(db: Session, request: BloodRequest) -> BloodRequest:
    if request.stage in CLOSED_STAGES:
        raise StageNotAllowed(f"This request is already {request.stage.lower()}.")
    return _move(db, request, "Cancelled", "requester")
