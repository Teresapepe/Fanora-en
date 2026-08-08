"""Upgrade official seeded community posts to structured Markdown bodies."""

import sqlalchemy as sa

from alembic import op

revision = "20260720_0013"
down_revision = "20260720_0012"
branch_labels = None
depends_on = None

POST_BODIES = {
    "00000000-0000-0000-0000-000000000003": """## The first time a song hit you

Some kinds of love come without warning. It might be a melody in your headphones, or the moment the stage lights come up and you suddenly feel your emotions were captured exactly right.

> What really matters isn't how early you became a fan, but how that love has carried you to today.

### A few prompts to get you started

- Where were you at the time?
- Which song, which stage, or which line moved you?
- How did it go on to become part of your life?

Reply thoughtfully to complete the matching fan task -- no manual review needed.""",
    "00000000-0000-0000-0000-000000000004": """## This week's listen-along: the song you can't bring yourself to skip

Leave the song you've been replaying lately here, and tell us why it deserves to be heard by more people.

### Suggested format

1. Write down the song title or which live version.
2. Share your favorite moment of emotion, arrangement, or stage performance.
3. Invite the next fan to keep the recommendations going.

Once posted, claimed lyrics-chain tasks are verified automatically by the system.""",
    "00000000-0000-0000-0000-000000000010": """## After the lights go down, the singalong lingers

The show ending doesn't mean it's over. As the crowd slowly disperses, the clips on our phones, a friend's hug, and that final song still pull us back to the venue.

> What are you most reluctant to let go of -- the lights, the singing, or the people singing beside you?

Write down a live memory you want to keep for the long run, and let similar moments meet again in the community.""",
    "00000000-0000-0000-0000-000000000011": """## What can a keepsake card hold?

If you were to design a keepsake card for your own fan journey, how would you choose the color, the date, and the words?

| Element | Source of inspiration |
| --- | --- |
| Main color | The lighting from a stage moment |
| Date | The first time you heard it, or the first time you were there |
| Text | A line that captures your own fandom |

Publish your design idea -- great ones may go on to the anniversary co-creation.""",
    "00000000-0000-0000-0000-000000000012": """## Tonight's live feeling, straight from your headphones

The same song, live, takes on new life through the breathing, the pauses, and the crowd's response.

- Which live version have you been replaying lately?
- What detail makes you want to listen to it again and again?
- If you were introducing it to someone hearing it for the first time, how would you describe it?

Share your pick, and go check out what other fans are looping too.""",
    "00000000-0000-0000-0000-000000000013": """## Make every bit of support seen

The Fanora co-creation poster aims to collect fans' different understandings of **Proof of Fandom**: long-term support, live participation, content creation, and countless genuine exchanges.

### How to participate

1. Choose an image, a color scheme, or one core statement.
2. Publish your co-creation write-up.
3. Browse and respond to other fans' work.

Great ideas will be carried into future community co-creation proposals.""",
}

LEGACY_BODIES = {
    "00000000-0000-0000-0000-000000000003": "Welcome to Fanora. Share the story of the first time a song, a stage, or a lyric moved you. Reply thoughtfully to complete the matching fan task -- no manual review needed.",
    "00000000-0000-0000-0000-000000000004": "Leave the song title and why you love it -- feel free to share what stretch of your life it got you through. Once your reply is posted, claimed tasks are verified automatically by the system.",
    "00000000-0000-0000-0000-000000000010": "The lights go down and the crowd slowly filters out, but the singalong still seems to be ringing in your ears. Share the live memory you most want to hold onto.",
    "00000000-0000-0000-0000-000000000011": "If you could design a keepsake card for your own fan journey, which lyric, which color, and which date would you put on it?",
    "00000000-0000-0000-0000-000000000012": "Some live versions give a familiar song a sudden new breath of life. Share a live recording you've been replaying lately.",
    "00000000-0000-0000-0000-000000000013": "Use images, text, or color schemes to express your understanding of Proof of Fandom. Great ideas will be carried into future community co-creation proposals.",
}


def update_bodies(values: dict[str, str]) -> None:
    connection = op.get_bind()
    for post_id, body in values.items():
        connection.execute(
            sa.text("UPDATE community_posts SET body = :body, updated_at = NOW() WHERE id = :post_id"),
            {"post_id": post_id, "body": body},
        )


def upgrade() -> None:
    update_bodies(POST_BODIES)


def downgrade() -> None:
    update_bodies(LEGACY_BODIES)
