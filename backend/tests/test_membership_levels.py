from app.core.database import database_service
from app.models.membership import MembershipLevel


async def test_membership_levels_are_returned_from_database_in_rank_order(client):
    async with database_service.session() as session:
        session.add_all(
            [
                MembershipLevel(
                    code="api-level-two",
                    name="API Level Two",
                    description="The second real database-backed level",
                    rank=902,
                    min_token_balance=500,
                    max_token_balance=999,
                    badge_image_url="/img/badges/moderate.png",
                ),
                MembershipLevel(
                    code="api-level-one",
                    name="API Level One",
                    description="The first real database-backed level",
                    rank=901,
                    min_token_balance=0,
                    max_token_balance=499,
                    badge_image_url="/img/badges/new.png",
                ),
                MembershipLevel(
                    code="api-level-hidden",
                    name="Disabled Level",
                    description="Should not be returned once disabled",
                    rank=903,
                    min_token_balance=1000,
                    max_token_balance=1499,
                    badge_image_url="/img/badges/severe.png",
                    is_active=False,
                ),
            ]
        )
        await session.commit()

    response = client.get("/api/v1/membership-levels")

    assert response.status_code == 200
    levels = [level for level in response.json() if level["code"].startswith("api-level-")]
    assert [level["code"] for level in levels] == ["api-level-one", "api-level-two"]
    assert levels[0]["badge_image_url"] == "/img/badges/new.png"
    assert levels[0]["min_token_balance"] == 0
    assert levels[1]["max_token_balance"] == 999
