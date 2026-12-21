"""Initial Alembic baseline; domain tables will be added in later revisions.

Revision ID: 0001_backend_baseline
Revises:
Create Date: 2026-12-18
"""
from typing import Sequence, Union

from alembic import op

revision: str = "0001_backend_baseline"
down_revision: Union[str, None] = None
branch_labels: Union[str, Sequence[str], None] = None
depends_on: Union[str, Sequence[str], None] = None


def upgrade() -> None:
    # The initial setup has no domain models or tables yet.
    pass


def downgrade() -> None:
    pass
