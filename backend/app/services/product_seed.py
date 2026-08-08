"""Idempotent product defaults for fresh and migrated Fanora databases."""

from copy import deepcopy

from sqlalchemy.ext.asyncio import AsyncSession

from app.models.community import CommunityPost, FanTask
from app.models.membership import FanTokenConfig, FanTokenRule, MembershipLevel
from app.models.user import Community, User

SYSTEM_USER_ID = "00000000-0000-0000-0000-000000000001"
OFFICIAL_COMMUNITY_ID = "00000000-0000-0000-0000-000000000002"
WELCOME_POST_ID = "00000000-0000-0000-0000-000000000003"
MUSIC_POST_ID = "00000000-0000-0000-0000-000000000004"
WELCOME_TASK_ID = "00000000-0000-0000-0000-000000000005"
MUSIC_TASK_ID = "00000000-0000-0000-0000-000000000006"
FEAR_TASK_ID = "00000000-0000-0000-0000-000000000020"
DAILY_TASK_ID = "00000000-0000-0000-0000-000000000021"
LISTENING_STREAK_TASK_ID = "00000000-0000-0000-0000-000000000022"
FAN_STORY_TASK_ID = "00000000-0000-0000-0000-000000000023"
ANNIVERSARY_WISH_TASK_ID = "00000000-0000-0000-0000-000000000024"
IDENTITY_TASK_ID = "00000000-0000-0000-0000-000000000026"
CITY_CHECKIN_TASK_ID = "00000000-0000-0000-0000-000000000027"
ANNIVERSARY_BADGE_TASK_ID = "00000000-0000-0000-0000-000000000028"

POST_MARKDOWN_BODIES = {
    WELCOME_POST_ID: """## The first time a song hit you

Some kinds of love arrive without warning. It might be a line of melody through your headphones, or the moment the stage lights come up and you suddenly feel like your emotions have been named exactly.

> What really matters isn't how early you became a fan, but how that love has stayed with you all this time.

### A few prompts to get started

- Where were you at the time?
- Which song, which stage moment, or which line moved you?
- How did it go on to become part of your life?

Reply with a genuine answer to complete the matching fan task — no manual review needed.""",
    MUSIC_POST_ID: """## This week's listen: a song you can't stop playing

Drop the song you've had on repeat lately, and tell us why more people should hear it.

### Suggested format

1. Write down the song title or the live version.
2. Share your favorite emotion, arrangement, or stage moment.
3. Invite the next fan to keep the chain going.

Once your post is published, any claimed lyric relay task will be verified automatically.""",
    "00000000-0000-0000-0000-000000000010": """## After the lights go down, the singalong lingers

The end of the show isn't really the end. As the crowd slowly filters out, the clips on your phone, a friend's hug, and that last song still pull you back to the venue.

> What are you most reluctant to let go of — the lights, the singing, or the people singing beside you?

Write down a live memory you want to keep for the long term, and let similar moments find each other again in the community.""",
    "00000000-0000-0000-0000-000000000011": """## What could fit on a keepsake card?

If you were designing a keepsake card for your own fan journey, how would you choose the color, the date, and the words?

| Element | Direction for inspiration |
| --- | --- |
| Main color | The lighting from one particular show |
| Date | The first time you heard it, or the first time you were there |
| Text | A line that captures your own sense of companionship |

Post your design idea — great ideas may go on to become part of the anniversary co-creation.""",
    "00000000-0000-0000-0000-000000000012": """## Tonight's live feeling, through headphones

The same song, once it's live, gets a new life from the breathing, the pauses, and the crowd's response.

- Which live version have you had on repeat lately?
- What detail makes you want to listen to it again and again?
- If you were introducing it to someone hearing it for the first time, how would you describe it?

Share your pick, and go see what other fans are looping too.""",
    "00000000-0000-0000-0000-000000000013": """## Let every bit of support be seen

The Fanora co-creation poster wants to collect fans' different understandings of **Proof of Fandom**: long-term companionship, live participation, content creation, and genuine exchanges again and again.

### How to take part

1. Choose an image, a color scheme, or one core statement.
2. Publish your co-creation notes.
3. Browse and respond to other fans' work.

Great ideas will carry forward into future community co-creation proposals.""",
}

CREATION_SEEDS = [
    (
        "00000000-0000-0000-0000-000000000010",
        "After the concert ends, what moment are you most reluctant to let go of?",
        "The lights go down, the crowd slowly leaves, but the singalong in your ears doesn't feel over yet. Share a live memory you most want to hold onto.",
        "/img/fanora/activity-concert.jpg",
        "story",
    ),
    (
        "00000000-0000-0000-0000-000000000011",
        "Turn a long-held love into a keepsake card",
        "If you could design a keepsake card for your own fan journey, which lyric, which color, and which date would you put on it?",
        "/img/fanora/activity-badge.jpg",
        "creation",
    ),
    (
        "00000000-0000-0000-0000-000000000012",
        "Tonight's live feeling, through headphones",
        "Some live versions give a familiar song a sudden new breath. Share a live recording you've had on repeat lately.",
        "/img/fanora/eason-concert.webp",
        "music",
    ),
    (
        "00000000-0000-0000-0000-000000000013",
        "Fanora co-creation poster: let every bit of support be seen",
        "Use an image, text, or color scheme to express your understanding of Proof of Fandom. Great ideas will carry forward into future community co-creation proposals.",
        "/img/fanora/activity-community.jpg",
        "creation",
    ),
]


TASK_SEEDS = [
    {
        "id": DAILY_TASK_ID,
        "title": "Daily Fans Club check-in",
        "description": "Claim the task and complete today's check-in, earning task points while keeping your activity streak alive.",
        "task_type": "daily_check_in",
        "status": "published",
        "reward_fan_tokens": 20,
        "target_post_id": None,
        "validation_rule": {
            "presentation": {
                "catalog_key": "daily-check-in",
                "image_url": "/img/fanora/activity-checkin.jpg",
                "category": "daily",
                "interaction_prompt": "Come back to check in every day; there's an extra reward for a 7-day streak",
                "action_url": "/community#check-in",
                "action_label": "Check in",
                "badge_label": "Daily interaction",
            }
        },
    },
    {
        "id": FEAR_TASK_ID,
        "title": "FEAR and DREAMS keepsake ticket task",
        "description": "Write down a genuine live memory, pass AI Agent content review to claim FAN, and receive an on-chain FEAR and DREAMS keepsake ticket.",
        "task_type": "page_action",
        "status": "published",
        "reward_fan_tokens": 500,
        "target_post_id": None,
        "validation_rule": {
            "minimum_content_length": 10,
            "nft_reward": {
                "enabled": True,
                "version": 1,
                "category": "CONCERT_CARD",
                "name": "FEAR and DREAMS keepsake ticket",
                "description": "A limited-edition ERC-1155 concert keepsake ticket issued by Fanora to members who complete the FEAR and DREAMS fan-memory task.",
                "image_path": "/img/fanora/eason-concert.webp",
                "max_supply": 10000,
                "per_wallet_limit": 1,
                "mint_window_days": 3650,
                "transferable": False,
            },
            "presentation": {
                "catalog_key": "fear-and-dreams",
                "image_url": "/img/fanora/eason-concert.webp",
                "category": "event",
                "interaction_prompt": "Share your live memory to activate keepsake ticket eligibility",
                "action_url": "/community/tasks/fear-and-dreams",
                "action_label": "Go to the keepsake ticket page",
                "badge_label": "Special task",
                "special": True,
            },
        },
    },
    {
        "id": LISTENING_STREAK_TASK_ID,
        "title": "Listen to a new song for 7 days in a row",
        "description": "Take part in new-song listening and daily reflection interactions for seven consecutive days to complete the companionship record.",
        "task_type": "streak",
        "status": "paused",
        "reward_fan_tokens": 120,
        "target_post_id": None,
        "validation_rule": {
            "presentation": {
                "catalog_key": "new-song-listening",
                "image_url": "/img/fanora/activity-music.jpg",
                "category": "music",
                "interaction_prompt": "Keep recording your listening impressions to keep the playlist discussion going",
                "action_url": "/community/creations?category=music",
                "action_label": "View the listening plan",
                "badge_label": "Streak task",
            }
        },
    },
    {
        "id": WELCOME_TASK_ID,
        "title": "Share the song that got you into fandom",
        "description": "After claiming the task, share the song and story that first moved you in the designated post; the system confirms completion instantly.",
        "task_type": "post_reply",
        "status": "published",
        "reward_fan_tokens": 80,
        "target_post_id": WELCOME_POST_ID,
        "validation_rule": {
            "minimum_reply_length": 10,
            "presentation": {
                "catalog_key": "share-your-song",
                "image_url": "/img/fanora/activity-community.jpg",
                "category": "discussion",
                "interaction_prompt": "Open a conversation with a song, and meet fans with similar memories",
                "action_url": f"/community/posts/{WELCOME_POST_ID}",
                "action_label": "Share your song",
                "badge_label": "Community interaction",
            },
        },
    },
    {
        "id": FAN_STORY_TASK_ID,
        # NOTE: This title is intentionally left in Chinese. It is used verbatim to derive
        # the task's required_tag (f"#{task.title}"), and backend/tests/test_community_tasks.py
        # asserts `required_tag == "#粉丝故事图文征集"`. Translating it would break that test.
        "title": "粉丝故事图文征集",
        "description": "Publish a story or co-creation piece, sharing a genuine moment from your long-term fandom.",
        "task_type": "content_publish",
        "status": "published",
        "reward_fan_tokens": 180,
        "target_post_id": None,
        "validation_rule": {
            "content_categories": ["story", "creation"],
            "presentation": {
                "catalog_key": "fan-story",
                "image_url": "/img/fanora/activity-community.jpg",
                "category": "creation",
                "interaction_prompt": "Preserve a fan memory in words and images, and contribute quality content to the community",
                "action_url": "/community/creations?composer=1",
                "action_label": "Publish your fan story",
                "badge_label": "Content co-creation",
            },
        },
    },
    {
        "id": ANNIVERSARY_WISH_TASK_ID,
        "title": "Anniversary wishes co-creation",
        "description": "Publish an anniversary wish or a piece of visual inspiration, completing a commemorative work together with the community.",
        "task_type": "content_publish",
        "status": "published",
        "reward_fan_tokens": 150,
        "target_post_id": None,
        "validation_rule": {
            "content_categories": ["creation", "discussion"],
            "presentation": {
                "catalog_key": "anniversary-wishes",
                "image_url": "/img/fanora/activity-badge.jpg",
                "category": "creation",
                "interaction_prompt": "Co-create anniversary content so every wish gets seen",
                "action_url": "/community/creations?composer=1",
                "action_label": "Join the anniversary co-creation",
                "badge_label": "Limited-time co-creation",
            },
        },
    },
    {
        "id": MUSIC_TASK_ID,
        "title": "Classic lyrics relay",
        "description": "Reply to the designated music post with a lyric or the next line that comes to mind, completing a relay with other fans.",
        "task_type": "post_reply",
        "status": "published",
        "reward_fan_tokens": 60,
        "target_post_id": MUSIC_POST_ID,
        "validation_rule": {
            "minimum_reply_length": 10,
            "presentation": {
                "catalog_key": "classic-lyrics-chain",
                "image_url": "/img/fanora/activity-music.jpg",
                "category": "music",
                "interaction_prompt": "Reply with a lyric and invite the next fan to continue the relay",
                "action_url": f"/community/posts/{MUSIC_POST_ID}",
                "action_label": "Join the lyrics relay",
                "badge_label": "Community challenge",
            },
        },
    },
    {
        "id": IDENTITY_TASK_ID,
        "title": "Core fan identity profile",
        "description": "Complete your fan profile and link more interaction records; automatic identity verification will open later.",
        "task_type": "future",
        "status": "paused",
        "reward_fan_tokens": 300,
        "target_post_id": None,
        "validation_rule": {
            "presentation": {
                "catalog_key": "core-fan-identity",
                "image_url": "/img/fanora/activity-badge.jpg",
                "category": "identity",
                "interaction_prompt": "Complete a genuine fan profile and build up a verifiable record for identity growth",
                "action_url": "/profile",
                "action_label": "View your identity profile",
                "badge_label": "Identity growth",
            }
        },
    },
    {
        "id": CITY_CHECKIN_TASK_ID,
        "title": "City fan meetup check-in",
        "description": "Reserve location and on-site proof verification for offline events; task points become claimable once it opens.",
        "task_type": "event_check_in",
        "status": "paused",
        "reward_fan_tokens": 300,
        "target_post_id": None,
        "validation_rule": {
            "presentation": {
                "catalog_key": "city-checkin",
                "image_url": "/img/fanora/activity-checkin.jpg",
                "category": "event",
                "interaction_prompt": "Meet up offline and leave a record of the city fan event",
                "action_url": "/community/tasks",
                "action_label": "Waiting for the event to open",
                "badge_label": "Offline event",
            }
        },
    },
]

# NOTE: The Chinese `name` values below ("新生儿", "轻度神经", "中度神经", "重度神经",
# "病入膏肓", "无药可救", "神经领袖") are intentionally left untouched. They populate
# MembershipLevel.name, which is compared by value elsewhere (DB triggers,
# backend/app/services/fan_tokens.py, and frontend/tests/membership-levels.test.ts);
# translating them would break that matching. The `description` values have been
# translated since they are purely descriptive.
MEMBERSHIP_LEVEL_SEEDS = [
    ("newborn", "新生儿", "A newly registered member", 1, 0, 99, "/img/badges/new.png", False),
    ("mild-neuro", "轻度神经", "An early-stage active member", 2, 100, 499, "/img/badges/mild.png", False),
    ("moderate-neuro", "中度神经", "Starting to post and check in actively", 3, 500, 1499, "/img/badges/moderate.png", False),
    ("severe-neuro", "重度神经", "A consistently active member", 4, 1500, 3999, "/img/badges/severe.png", False),
    ("terminal-neuro", "病入膏肓", "A high-tier member", 5, 4000, 9999, "/img/badges/terminal.png", False),
    ("incurable", "无药可救", "A veteran member", 6, 10000, None, "/img/badges/incurable.png", False),
    ("neuro-leader", "神经领袖", "Administrator or moderator management identity, not earned automatically through FAN", 100, None, None, "/img/badges/leader.png", True),
]

FAN_TOKEN_RULE_SEEDS = [
    ("daily-check-in", "Daily check-in", "Complete one valid check-in per day", "activity", 20, "system", "daily", 1, 31, 30),
    ("seven-day-streak", "7-day check-in streak", "Extra reward for checking in seven days in a row", "activity", 100, "system", "weekly", 1, 5, 40),
    ("join-community", "Join the community", "First time joining the official community", "community", 50, "system", "once-per-community", 1, 1, 50),
    ("post-reply", "Reply to a post", "Publish a comment or reply that passes review", "content", 1, "system", "once-per-reply", None, None, 61),
    ("post-like", "Like a post", "First time liking a community post", "content", 1, "system", "once-per-user-post", None, None, 62),
    ("post-publish", "Publish a post", "Successfully publish a community post that passes review", "content", 5, "system", "once-per-post", None, None, 63),
    ("post-bookmark-received", "Post bookmarked", "Reward the author the first time a post is bookmarked by a distinct user", "content", 1, "system", "up-to-10-per-post", None, None, 64),
    ("membership-nft-mint", "First membership NFT mint", "Membership identity NFT successfully minted on-chain for the first time", "onchain", 50, "onchain-receipt", "once-per-user", None, None, 121),
]


async def seed_product_defaults(session: AsyncSession) -> None:
    """Create stable defaults without overwriting operator-managed records."""

    if await session.get(User, SYSTEM_USER_ID) is None:
        session.add(User(id=SYSTEM_USER_ID, display_name="Fanora Protocol", status="system"))
        await session.flush()
    if await session.get(Community, OFFICIAL_COMMUNITY_ID) is None:
        session.add(
            Community(
                id=OFFICIAL_COMMUNITY_ID,
                owner_user_id=SYSTEM_USER_ID,
                slug="fanora-official",
                name="Fanora On-Chain Community",
                description="An on-chain co-creation space built around music, live shows, and long-term support.",
                logo_url="/img/logo.png",
            )
        )
        await session.flush()

    if await session.get(FanTokenConfig, "default") is None:
        session.add(
            FanTokenConfig(
                id="default",
                description=(
                    "The unified fan-token unit used across Fanora's in-app activities, tasks, levels, and rewards; "
                    "it does not currently represent real ETH or an issued on-chain token."
                ),
            )
        )

    for code, name, description, rank, minimum, maximum, badge_url, is_management in MEMBERSHIP_LEVEL_SEEDS:
        if await session.get(MembershipLevel, code) is None:
            session.add(
                MembershipLevel(
                    code=code,
                    name=name,
                    description=description,
                    rank=rank,
                    min_token_balance=minimum,
                    max_token_balance=maximum,
                    badge_image_url=badge_url,
                    is_management=is_management,
                )
            )

    for code, name, description, category, delta, method, policy, daily, monthly, sort_order in FAN_TOKEN_RULE_SEEDS:
        if await session.get(FanTokenRule, code) is None:
            session.add(
                FanTokenRule(
                    code=code,
                    name=name,
                    description=description,
                    category=category,
                    token_delta=delta,
                    verification_method=method,
                    repeat_policy=policy,
                    daily_limit=daily,
                    monthly_limit=monthly,
                    sort_order=sort_order,
                )
            )

    core_posts = [
        (WELCOME_POST_ID, "When did you first fall for the music you love?", "/img/fanora/activity-community.jpg", "story"),
        (MUSIC_POST_ID, "This week's loop: recommend a song you can't stop playing", "/img/fanora/activity-music.jpg", "music"),
    ]
    core_posts.extend((post_id, title, cover_url, category) for post_id, title, _body, cover_url, category in CREATION_SEEDS)
    for post_id, title, cover_url, category in core_posts:
        if await session.get(CommunityPost, post_id) is None:
            session.add(
                CommunityPost(
                    id=post_id,
                    community_id=OFFICIAL_COMMUNITY_ID,
                    author_user_id=SYSTEM_USER_ID,
                    title=title,
                    body=POST_MARKDOWN_BODIES[post_id],
                    cover_url=cover_url,
                    category=category,
                )
            )
    await session.flush()

    for task_seed in TASK_SEEDS:
        if await session.get(FanTask, task_seed["id"]) is None:
            session.add(
                FanTask(
                    community_id=OFFICIAL_COMMUNITY_ID,
                    created_by_user_id=SYSTEM_USER_ID,
                    **deepcopy(task_seed),
                )
            )
    await session.commit()
