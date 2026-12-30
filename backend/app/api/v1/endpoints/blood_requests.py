"""Post, track and cancel a request; confirm and progress it at a blood centre."""

from typing import Annotated

from fastapi import APIRouter, Depends, Header, HTTPException
from sqlalchemy.orm import Session

from app.auth.staff import require_staff
from app.db.session import get_db
from app.models import BloodRequest
from app.schemas.blood_request import (
    CentreRequestOut,
    RequestCreate,
    RequestCreated,
    RequestOut,
    StageChange,
)
from app.services import blood_requests as service

router = APIRouter(prefix="/requests", tags=["blood requests"])
centre_router = APIRouter(
    prefix="/centre/requests",
    tags=["blood centre desk"],
    dependencies=[Depends(require_staff)],
)
Db = Annotated[Session, Depends(get_db)]
TrackingKey = Annotated[str, Header(alias="X-Tracking-Key")]


def _own_request(
    db: Session, reference: str, key: str, *, for_update: bool = False
) -> BloodRequest:
    request = service.find_request(db, reference, for_update=for_update)
    # Same answer for both cases, so references cannot be guessed one by one.
    if request is None or not service.key_matches(request, key):
        raise HTTPException(404, "Request not found.")
    return request


def _centre_view(request: BloodRequest) -> CentreRequestOut:
    fields = {
        name: getattr(request, name)
        for name in CentreRequestOut.model_fields
        if name != "next_stages"
    }
    return CentreRequestOut(**fields, next_stages=service.next_stages(request.stage))


@router.post("", response_model=RequestCreated, status_code=201)
def post_request(data: RequestCreate, db: Db) -> RequestCreated:
    request, key = service.create_request(db, data)
    view = RequestOut.model_validate(request)
    return RequestCreated(**dict(view), tracking_key=key)


@router.get("/{reference}", response_model=RequestOut)
def track_request(reference: str, key: TrackingKey, db: Db) -> BloodRequest:
    return _own_request(db, reference, key)


@router.post("/{reference}/cancel", response_model=RequestOut)
def cancel_request(reference: str, key: TrackingKey, db: Db) -> BloodRequest:
    request = _own_request(db, reference, key, for_update=True)
    try:
        return service.cancel_by_requester(db, request)
    except service.StageNotAllowed as error:
        raise HTTPException(409, str(error)) from None


@centre_router.get("", response_model=list[CentreRequestOut])
def list_centre_requests(db: Db) -> list[CentreRequestOut]:
    return [_centre_view(request) for request in service.list_requests(db)]


@centre_router.post("/{reference}/stage", response_model=CentreRequestOut)
def change_stage(reference: str, change: StageChange, db: Db) -> CentreRequestOut:
    request = service.find_request(db, reference, for_update=True)
    if request is None:
        raise HTTPException(404, "Request not found.")
    try:
        return _centre_view(service.move_by_centre(db, request, change.to))
    except service.StageNotAllowed as error:
        raise HTTPException(409, str(error)) from None
