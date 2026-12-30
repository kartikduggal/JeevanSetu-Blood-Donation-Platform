"""Request and response shapes for the blood request flow."""

from datetime import datetime, timezone
from typing import Annotated, Literal

from pydantic import (
    BaseModel,
    BeforeValidator,
    ConfigDict,
    Field,
    PlainSerializer,
    StringConstraints,
)

BloodGroup = Annotated[
    Literal["A+", "A−", "B+", "B−", "AB+", "AB−", "O+", "O−"],
    # The website uses the typographic minus; accept a keyboard hyphen as well.
    BeforeValidator(lambda v: v.replace("-", "−") if isinstance(v, str) else v),
]
Component = Literal["Whole blood", "Red cells", "Platelets", "Plasma"]
Urgency = Literal[
    "Critical (within 6 hours)", "Urgent (within 24 hours)", "Planned (2+ days)"
]
Stage = Literal[
    "Submitted",
    "Confirmed",
    "Donors contacted",
    "Donor accepted",
    "Screened",
    "Fulfilled",
    "Rejected",
    "Cancelled",
]
UtcTime = Annotated[
    datetime,
    PlainSerializer(lambda v: v.replace(tzinfo=timezone.utc).isoformat(), return_type=str),
]


def _text(max_length: int):
    return Annotated[
        str,
        StringConstraints(strip_whitespace=True, min_length=2, max_length=max_length),
    ]


class RequestCreate(BaseModel):
    patient_group: BloodGroup
    component: Component
    units: int = Field(ge=1, le=20)
    urgency: Urgency
    hospital: _text(160)
    city: _text(80)
    needed_by: datetime | None = None
    contact_name: _text(80)
    contact_phone: Annotated[
        str,
        StringConstraints(strip_whitespace=True, pattern=r"^\+?[0-9][0-9 \-]{8,17}$"),
    ]


class EventOut(BaseModel):
    model_config = ConfigDict(from_attributes=True)

    stage: Stage
    actor: Literal["requester", "centre"]
    at: UtcTime


class RequestOut(BaseModel):
    """What the family sees. It never contains the contact details."""

    model_config = ConfigDict(from_attributes=True)

    reference: str
    patient_group: BloodGroup
    component: Component
    units: int
    urgency: Urgency
    hospital: str
    city: str
    needed_by: UtcTime | None
    stage: Stage
    created_at: UtcTime
    events: list[EventOut]


class RequestCreated(RequestOut):
    """Returned once. The key cannot be recovered later."""

    tracking_key: str


class CentreRequestOut(RequestOut):
    """What blood centre staff see, including how to call the family back."""

    contact_name: str
    contact_phone: str
    next_stages: list[Stage]


class StageChange(BaseModel):
    to: Stage
