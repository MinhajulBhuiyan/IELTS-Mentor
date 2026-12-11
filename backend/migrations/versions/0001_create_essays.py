"""create essays table

Revision ID: 0001
Revises:
"""
import sqlalchemy as sa
from alembic import op

revision = "0001"
down_revision = None
branch_labels = None
depends_on = None


def upgrade() -> None:
    op.create_table(
        "essays",
        sa.Column("id", sa.Uuid(), primary_key=True),
        sa.Column("module", sa.String(20), nullable=False),
        sa.Column("task", sa.String(10), nullable=False),
        sa.Column("prompt", sa.Text(), nullable=False),
        sa.Column("text", sa.Text(), nullable=False),
        sa.Column("word_count", sa.Integer(), nullable=False),
        sa.Column("created_at", sa.DateTime(timezone=True), server_default=sa.func.now(), nullable=False),
    )
    op.create_index("ix_essays_created_at", "essays", ["created_at"])


def downgrade() -> None:
    op.drop_index("ix_essays_created_at", table_name="essays")
    op.drop_table("essays")
