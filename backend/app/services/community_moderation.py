"""Lenient community publishing moderation, separate from Quest verification."""

from typing import Literal

from app.agents.content_review import content_review_agent
from app.schemas.content_review import ContentReviewRequest, ContentReviewResult


async def moderate_community_content(
    *,
    content_type: Literal["post", "reply"],
    source_id: str,
    title: str = "",
    body: str,
    category: str | None = None,
) -> ContentReviewResult:
    return await content_review_agent.review(
        ContentReviewRequest(
            task_id=f"community-{content_type}-moderation",
            task_title="Fanora community content publishing",
            task_description="Publish content around the Fanora fan community, music, concert memories, fan stories, community co-creation, or related interactions.",
            interaction_prompt="Determine whether the content is suitable for publishing to the Fanora community; allow brief, ordinary, genuine fan expressions.",
            content_type=content_type,
            source_id=source_id,
            title=title,
            body=body,
            category=category,
            required_tag=None,
            minimum_length=2 if content_type == "reply" else 4,
        )
    )
