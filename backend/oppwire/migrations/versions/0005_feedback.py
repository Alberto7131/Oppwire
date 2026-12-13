"""user feedback, post vectors and the learned priority shift

Revision ID: 0005
Revises: 0004
"""
import sqlalchemy as sa
from alembic import op

revision = "0005"
down_revision = "0004"


def _post_id() -> sa.Column:
    return sa.Column("post_id", sa.String(64), sa.ForeignKey("posts.id", ondelete="CASCADE"), primary_key=True)


def upgrade() -> None:
    op.create_table("feedback", _post_id(), sa.Column("category", sa.String(16)),
                    sa.Column("saved", sa.Boolean, nullable=False), sa.Column("done", sa.Boolean, nullable=False),
                    sa.Column("dismissed", sa.Boolean, nullable=False), sa.Column("updated_at", sa.DateTime, nullable=False))
    op.create_table("embeddings", _post_id(), sa.Column("model", sa.String(128), nullable=False),
                    sa.Column("vector", sa.LargeBinary, nullable=False))
    op.add_column("posts", sa.Column("taste", sa.Integer, nullable=False, server_default="0"))


def downgrade() -> None:
    op.drop_column("posts", "taste")  # not batch mode: rebuilding posts would cascade-delete every classification
    op.drop_table("embeddings")
    op.drop_table("feedback")
