import pytest
from langchain_core.messages import AIMessage, HumanMessage
from pydantic import BaseModel

from app.core.config import settings
from app.services.llm.service import LLMService, LLMUnavailable


class StructuredDraft(BaseModel):
    name: str
    description: str


class FakeModel:
    def __init__(self, content: str) -> None:
        self.content = content

    async def ainvoke(self, messages, config=None):
        del messages, config
        return AIMessage(content=self.content)


class FakeRegistry:
    model_names = ["primary-model", "fallback-model"]

    def build(self, model_name: str) -> FakeModel:
        if model_name == "primary-model":
            return FakeModel('{"name": "Flower Sea Echo"\n"description": "Response missing a comma"}')
        return FakeModel('{"name": "Flower Sea Echo", "description": "Valid response from the fallback model"}')


class AllMalformedRegistry:
    model_names = ["primary-model", "fallback-model"]

    def build(self, model_name: str) -> FakeModel:
        return FakeModel(f'{{"name": "{model_name}"\n"description": "Response missing a comma"}}')


class PrefixedJsonRegistry:
    model_names = ["chatty-model"]

    def build(self, model_name: str) -> FakeModel:
        del model_name
        return FakeModel('Review result as follows:\n{"name": "Flower Sea Echo", "description": "Valid response with a prefixed note"}\nPlease refer to it.')


async def test_structured_call_uses_fallback_model_when_primary_returns_malformed_json(monkeypatch) -> None:
    monkeypatch.setattr(settings, "openai_api_key", "test-key")
    monkeypatch.setattr(settings, "openai_base_url", "https://api.siliconflow.cn/v1")
    service = LLMService(FakeRegistry())

    result = await service.call_structured([HumanMessage(content="draft metadata")], StructuredDraft)

    assert result == StructuredDraft(name="Flower Sea Echo", description="Valid response from the fallback model")


async def test_structured_call_wraps_format_errors_after_all_models_fail(monkeypatch) -> None:
    monkeypatch.setattr(settings, "openai_api_key", "test-key")
    monkeypatch.setattr(settings, "openai_base_url", "https://api.siliconflow.cn/v1")
    service = LLMService(AllMalformedRegistry())

    with pytest.raises(LLMUnavailable, match="All configured models failed: No JSON object found"):
        await service.call_structured([HumanMessage(content="draft metadata")], StructuredDraft)


async def test_structured_call_extracts_json_from_chatty_siliconflow_response(monkeypatch) -> None:
    monkeypatch.setattr(settings, "openai_api_key", "test-key")
    monkeypatch.setattr(settings, "openai_base_url", "https://api.siliconflow.cn/v1")
    service = LLMService(PrefixedJsonRegistry())

    result = await service.call_structured([HumanMessage(content="draft metadata")], StructuredDraft)

    assert result == StructuredDraft(name="Flower Sea Echo", description="Valid response with a prefixed note")
