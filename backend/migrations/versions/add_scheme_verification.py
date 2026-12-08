
from alembic import op
import sqlalchemy as sa


revision = "a91c72e4b650"
down_revision = "f68d9bcde433"
branch_labels = None
depends_on = None


def upgrade():
    op.add_column(
        "schemes",
        sa.Column(
            "source_url",
            sa.String(),
            nullable=True,
        ),
    )

    op.add_column(
        "schemes",
        sa.Column(
            "eligibility_verified",
            sa.Boolean(),
            nullable=False,
            server_default=sa.false(),
        ),
    )


def downgrade():
    op.drop_column("schemes", "eligibility_verified")
    op.drop_column("schemes", "source_url")
