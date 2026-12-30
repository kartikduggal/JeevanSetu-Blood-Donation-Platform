"""Blood requests and the history of every stage change."""

from datetime import datetime, timezone

from sqlalchemy import DateTime, ForeignKey, Integer, String
from sqlalchemy.orm import Mapped, mapped_column, relationship

from app.db.base import Base


def utc_now() -> datetime:
    """MySQL DATETIME has no time zone, so every stored time is naive UTC."""
    return datetime.now(timezone.utc).replace(tzinfo=None, microsecond=0)


class BloodRequest(Base):
    __tablename__ = "blood_requests"

    id: Mapped[int] = mapped_column(Integer, primary_key=True, autoincrement=True)
    reference: Mapped[str] = mapped_column(String(12), unique=True)
    # Only a hash is stored: a database leak must not let anyone open a request.
    tracking_key_hash: Mapped[str] = mapped_column(String(64))
    patient_group: Mapped[str] = mapped_column(String(3))
    component: Mapped[str] = mapped_column(String(20))
    units: Mapped[int] = mapped_column(Integer)
    urgency: Mapped[str] = mapped_column(String(30))
    hospital: Mapped[str] = mapped_column(String(160))
    city: Mapped[str] = mapped_column(String(80))
    needed_by: Mapped[datetime | None] = mapped_column(DateTime)
    contact_name: Mapped[str] = mapped_column(String(80))
    contact_phone: Mapped[str] = mapped_column(String(20))
    stage: Mapped[str] = mapped_column(String(20), index=True)
    created_at: Mapped[datetime] = mapped_column(DateTime, default=utc_now)

    events: Mapped[list["RequestEvent"]] = relationship(
        back_populates="request",
        cascade="all, delete-orphan",
        order_by="RequestEvent.id",
    )


class RequestEvent(Base):
    __tablename__ = "request_events"

    id: Mapped[int] = mapped_column(Integer, primary_key=True, autoincrement=True)
    request_id: Mapped[int] = mapped_column(
        ForeignKey("blood_requests.id", ondelete="CASCADE"), index=True
    )
    stage: Mapped[str] = mapped_column(String(20))
    actor: Mapped[str] = mapped_column(String(20))
    at: Mapped[datetime] = mapped_column(DateTime, default=utc_now)

    request: Mapped[BloodRequest] = relationship(back_populates="events")
