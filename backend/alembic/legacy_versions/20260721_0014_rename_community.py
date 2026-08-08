"""Rename the public community for the on-chain product experience."""

from alembic import op

revision = "20260721_0014"
down_revision = "20260720_0013"
branch_labels = None
depends_on = None


def upgrade() -> None:
    op.get_bind().exec_driver_sql(
        """
        UPDATE users
        SET display_name = 'Fanora Protocol', updated_at = NOW()
        WHERE id = '00000000-0000-0000-0000-000000000001';

        UPDATE communities
        SET name = 'Fanora On-Chain Community',
            description = 'An on-chain co-creation space centered on music, live shows, and long-term support.',
            updated_at = NOW()
        WHERE slug = 'fanora-official';
        """
    )


def downgrade() -> None:
    op.get_bind().exec_driver_sql(
        """
        UPDATE users
        SET display_name = 'Fanora Official', updated_at = NOW()
        WHERE id = '00000000-0000-0000-0000-000000000001';

        UPDATE communities
        SET name = 'Fanora Official Community',
            description = 'The one and only official fan community centered on music, live shows, and long-term support.',
            updated_at = NOW()
        WHERE slug = 'fanora-official';
        """
    )
