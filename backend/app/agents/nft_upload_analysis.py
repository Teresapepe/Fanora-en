"""Multimodal metadata analysis for creator-uploaded NFT artwork."""

from langchain_core.messages import HumanMessage, SystemMessage

from app.core.logging import logger
from app.schemas.nft_agent import (
    NftUploadedImageAnalysisResponse,
    NftUploadedImageNarrative,
    NftVisualTemplate,
)
from app.services.llm import LLMService, llm_service
from app.services.llm.service import LLMUnavailable

UPLOAD_ANALYSIS_SYSTEM_PROMPT = """
You are Fanora's NFT visual curator and fan-culture editor. Analyze the image the user actually uploaded, and return only a JSON object matching the schema.

Must return: name, description, story_summary, image_prompt, suggested_attributes.
- name: a concise NFT name in English suitable for display in a collection, avoiding generic labels like "Untitled" or a file name.
- description: a two-to-three sentence description in English, faithful to the image, without fabricating a real concert, relationship, or exclusive experience.
- story_summary: summarize the image's subject, composition, color, materials, and mood, for use in the later five-dimension analysis.
- image_prompt: a complete description of the current image's visual content, including the given visual template and visual style, to make further iteration easier.
- suggested_attributes: up to 8 public attributes, each containing only trait_type and value.

Must not claim the work has already been published, put on-chain, pinned to IPFS, or has investment value. Must not guess the content based only on the file name.
""".strip()


class NftUploadAnalysisAgent:
    def __init__(self, model_service: LLMService = llm_service) -> None:
        self._model_service = model_service

    @staticmethod
    def _fallback(
        template: NftVisualTemplate,
        style_prompt: str,
    ) -> NftUploadedImageAnalysisResponse:
        return NftUploadedImageAnalysisResponse(
            name=f"{template.name} Collectible"[:100],
            description="This work is based on the creator's uploaded original image, preserving the current composition, color, and visual subject, and enters the version gallery as an editable fan collectible.",
            story_summary="The creator uploaded an NFT image awaiting curation; the current version will continue the collectible analysis using the selected visual template and visual style.",
            image_prompt=(
                f"Use the uploaded artwork as the visual source of truth. Preserve its subject, composition, palette, "
                f"materials and emotional atmosphere. Visual template: {template.prompt}. Selected visual style: {style_prompt}."
            )[:1500],
            suggested_attributes=[
                {"trait_type": "Source", "value": "Creator upload"},
                {"trait_type": "Visual template", "value": template.name[:120]},
            ],
            theme=template.name,
            metadata_source="rules",
            degraded=True,
        )

    async def analyze(
        self,
        *,
        image_url: str,
        template: NftVisualTemplate,
        style_name: str,
        style_prompt: str,
    ) -> NftUploadedImageAnalysisResponse:
        fallback = self._fallback(template, style_prompt)
        if not self._model_service.available:
            return fallback
        instruction = (
            f"Visual template: {template.name}\n"
            f"Template prompt: {template.prompt}\n"
            f"Visual style selected by the user: {style_name}\n"
            f"Visual style prompt: {style_prompt}\n"
            "Please look directly at the image and generate the NFT name, description, story summary, iterable image prompt, and public attributes."
        )
        try:
            result = await self._model_service.call_structured(
                [
                    SystemMessage(content=UPLOAD_ANALYSIS_SYSTEM_PROMPT),
                    HumanMessage(
                        content=[
                            {"type": "text", "text": instruction},
                            {"type": "image_url", "image_url": {"url": image_url}},
                        ]
                    ),
                ],
                NftUploadedImageNarrative,
            )
            return NftUploadedImageAnalysisResponse(
                **result.model_dump(),
                theme=template.name,
                metadata_source="llm",
                degraded=False,
            )
        except (LLMUnavailable, ValueError, TypeError):
            logger.exception("nft_uploaded_image_analysis_fallback")
            return fallback


nft_upload_analysis_agent = NftUploadAnalysisAgent()
