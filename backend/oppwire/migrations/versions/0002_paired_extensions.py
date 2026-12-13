"""paired_extensions replaces devices

Posts are untouched. Tokens in the old devices table carry no extension instance id, so those browsers
must pair again; keeping them would leave a second, unchecked way in.

Revision ID: 0002
Revises: 0001
"""
import sqlalchemy as sa
from alembic import op

from oppwire.db import UTCDateTime

revision = "0002"
down_revision = "0001"


def upgrade() -> None:
    op.create_table(
        "paired_extensions",
        sa.Column("id", sa.Integer, primary_key=True, autoincrement=True),
        sa.Column("extension_instance_id", sa.String(64), nullable=False, unique=True),
        sa.Column("browser", sa.String(32), nullable=False),
        sa.Column("profile_label", sa.String(64), nullable=False),
        sa.Column("token_hash", sa.String(64), unique=True),
        sa.Column("paired_at", UTCDateTime, nullable=False),
        sa.Column("last_seen_at", UTCDateTime),
        sa.Column("status", sa.String(16), nullable=False, server_default="paired"),
        sa.CheckConstraint("status IN ('paired', 'removed')", name="ck_paired_extensions_status"),
    )
    op.drop_table("devices")


def downgrade() -> None:
    op.create_table(
        "devices",
        sa.Column("id", sa.Integer, primary_key=True, autoincrement=True),
        sa.Column("name", sa.String(64), nullable=False),
        sa.Column("token_hash", sa.String(64), nullable=False, unique=True),
        sa.Column("created_at", UTCDateTime, nullable=False),
        sa.Column("last_seen_at", UTCDateTime),
        sa.Column("revoked", sa.Boolean, nullable=False, server_default=sa.false()),
    )
    op.drop_table("paired_extensions")
