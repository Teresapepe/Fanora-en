from app.agents.nft_upload_analysis import NftUploadAnalysisAgent
from app.schemas.nft_agent import NftUploadedImageNarrative, NftVisualTemplate


def _template() -> NftVisualTemplate:
    return NftVisualTemplate(
        id="concert",
        name="Concert Keepsake",
        category="Music",
        description="Concert collectible template",
        prompt="premium concert keepsake with layered paper and cinematic light",
        palette=["#8B5CF6"],
        elements=["Ticket stub"],
        forbidden=["Watermark"],
        preview_image_url="https://img.example/template.webp",
        reference_image_urls=[],
        is_system=True,
    )


class UnavailableModelService:
    available = False


class CapturingModelService:
    available = True

    def __init__(self) -> None:
        self.messages = []

    async def call_structured(self, messages, response_model):
        self.messages = messages
        assert response_model is NftUploadedImageNarrative
        return response_model(
            name="Flower Sea Echo",
            description="The image forms a dreamlike stage from blooming flowers and mirrored figure silhouettes, with a cool gray background setting off vivid floral colors. It suits a collectible poster themed around concert memories.",
            story_summary="Mirrored figure silhouettes frame a central sea of flowers in a symmetrical composition, with gray-blue mist and highly saturated flowers evoking a dreamlike, commemorative feeling.",
            image_prompt="surreal concert keepsake, mirrored portraits, vivid flowers, cinematic gray-blue clouds",
            suggested_attributes=[{"trait_type": "Composition", "value": "Mirrored twins"}],
        )


async def test_uploaded_image_analysis_has_deterministic_fallback() -> None:
    result = await NftUploadAnalysisAgent(UnavailableModelService()).analyze(
        image_url="https://img.example/upload.webp",
        template=_template(),
        style_name="Archival ticket stub",
        style_prompt="tactile ticket stub",
    )

    assert result.metadata_source == "rules"
    assert result.degraded is True
    assert result.name
    assert result.description
    assert result.suggested_attributes[0].value == "创作者上传"


async def test_uploaded_image_analysis_sends_actual_image_to_multimodal_llm() -> None:
    model = CapturingModelService()
    result = await NftUploadAnalysisAgent(model).analyze(
        image_url="https://img.example/upload.webp",
        template=_template(),
        style_name="Archival ticket stub",
        style_prompt="tactile ticket stub",
    )

    assert result.metadata_source == "llm"
    assert result.name == "Flower Sea Echo"
    human_content = model.messages[1].content
    assert human_content[1] == {
        "type": "image_url",
        "image_url": {"url": "https://img.example/upload.webp"},
    }
