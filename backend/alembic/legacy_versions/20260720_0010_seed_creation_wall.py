"""Seed enough official creations to demonstrate the masonry community wall."""

from alembic import op


revision = "20260720_0010"
down_revision = "20260720_0009"
branch_labels = None
depends_on = None


POST_IDS = [
    "00000000-0000-0000-0000-000000000010",
    "00000000-0000-0000-0000-000000000011",
    "00000000-0000-0000-0000-000000000012",
    "00000000-0000-0000-0000-000000000013",
]


def upgrade() -> None:
    op.execute(
        """
        INSERT INTO community_posts
            (id, community_id, author_user_id, title, body, cover_url, category, status, reply_count, created_at, updated_at)
        VALUES
            ('00000000-0000-0000-0000-000000000010',
             (SELECT id FROM communities WHERE slug = 'fanora-official'),
             '00000000-0000-0000-0000-000000000001',
             'After the concert ends, which moment are you most reluctant to let go of?',
             'The lights go down and the crowd slowly filters out, but the singalong still seems to be ringing in your ears. Share the live memory you most want to hold onto.',
             '/img/fanora/activity-concert.jpg', 'story', 'published', 0, NOW(), NOW()),
            ('00000000-0000-0000-0000-000000000011',
             (SELECT id FROM communities WHERE slug = 'fanora-official'),
             '00000000-0000-0000-0000-000000000001',
             'Turn your long-time fandom into a keepsake card',
             'If you could design a keepsake card for your own fan journey, which lyric, which color, and which date would you put on it?',
             '/img/fanora/activity-badge.jpg', 'creation', 'published', 0, NOW(), NOW()),
            ('00000000-0000-0000-0000-000000000012',
             (SELECT id FROM communities WHERE slug = 'fanora-official'),
             '00000000-0000-0000-0000-000000000001',
             'Tonight''s live feeling, straight from your headphones',
             'Some live versions give a familiar song a sudden new breath of life. Share a live recording you''ve been replaying lately.',
             '/img/fanora/eason-concert.webp', 'music', 'published', 0, NOW(), NOW()),
            ('00000000-0000-0000-0000-000000000013',
             (SELECT id FROM communities WHERE slug = 'fanora-official'),
             '00000000-0000-0000-0000-000000000001',
             'Fanora Co-Creation Poster: Make Every Bit of Support Seen',
             'Use images, text, or color schemes to express your understanding of Proof of Fandom. Great ideas will be carried into future community co-creation proposals.',
             '/img/fanora/activity-community.jpg', 'creation', 'published', 0, NOW(), NOW())
        ON CONFLICT (id) DO NOTHING;
        """
    )


def downgrade() -> None:
    ids = ", ".join(f"'{post_id}'" for post_id in POST_IDS)
    op.execute(f"DELETE FROM community_posts WHERE id IN ({ids})")
