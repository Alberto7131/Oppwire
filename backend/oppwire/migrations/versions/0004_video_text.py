"""text read from post videos

Revision ID: 0004
Revises: 0003
"""
import sqlalchemy as sa
from alembic import op

revision = "0004"
down_revision = "0003"

_COLUMNS = ("video_text", "video_source", "video_status", "video_error", "video_attempts")


def upgrade() -> None:
    op.add_column("posts", sa.Column("video_text", sa.Text))
    op.add_column("posts", sa.Column("video_source", sa.String(16)))
    op.add_column("posts", sa.Column("video_status", sa.String(16)))
    op.add_column("posts", sa.Column("video_error", sa.Text))
    op.add_column("posts", sa.Column("video_attempts", sa.Integer, nullable=False, server_default="0"))


def downgrade() -> None:
    # Not batch mode: rebuilding posts would cascade-delete every classification.
    for name in _COLUMNS:
        op.drop_column("posts", name)
