"""text read from post media

Revision ID: 0003
Revises: 0002
"""
import sqlalchemy as sa
from alembic import op

revision = "0003"
down_revision = "0002"

_COLUMNS = ("media_text", "media_status", "media_error", "media_attempts")


def upgrade() -> None:
    op.add_column("posts", sa.Column("media_text", sa.Text))
    op.add_column("posts", sa.Column("media_status", sa.String(16)))
    op.add_column("posts", sa.Column("media_error", sa.Text))
    op.add_column("posts", sa.Column("media_attempts", sa.Integer, nullable=False, server_default="0"))


def downgrade() -> None:
    # Not batch mode: rebuilding posts would cascade-delete every classification.
    for name in _COLUMNS:
        op.drop_column("posts", name)
