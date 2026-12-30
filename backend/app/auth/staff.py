"""Shared access code for the blood centre desk.

This is a stepping stone for the prototype. Individual staff accounts and roles
replace it in the authentication phase.
"""

import hmac
from typing import Annotated

from fastapi import Header, HTTPException

from app.core.config import get_settings


def require_staff(x_staff_code: Annotated[str, Header()] = "") -> None:
    expected = get_settings().staff_access_code
    if not expected:
        raise HTTPException(503, "Set STAFF_ACCESS_CODE to use the blood centre desk.")
    if not hmac.compare_digest(x_staff_code.encode(), expected.encode()):
        raise HTTPException(401, "That access code is not correct.")
