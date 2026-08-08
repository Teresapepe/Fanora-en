import assert from "node:assert/strict";
import test from "node:test";

import { buildForgeAnalyzePayload, forgeStrategyTooltipText } from "../lib/nft/forge-request";

test("forge analysis payload is normalized to the backend schema before version analysis", () => {
  const payload = buildForgeAnalyzePayload({
    conversationId: "c".repeat(90),
    templateId: "t".repeat(70),
    visualStyle: "",
    title: "Art",
    storySummary: "Like it",
    description: "Memento",
    imagePrompt: "Warm light",
    imageUrl: "https://img.example/version-2.png",
    referenceImageUrls: [
      "https://img.example/1.png",
      "https://img.example/1.png",
      "https://img.example/2.png",
      "https://img.example/3.png",
      "https://img.example/4.png",
      "https://img.example/5.png",
      "https://img.example/6.png",
      "https://img.example/7.png",
    ],
    suggestedAttributes: [
      { trait_type: "Mood", value: "Warm" },
      { trait_type: "", value: "Ignore" },
      ...Array.from({ length: 9 }, (_, index) => ({ trait_type: `attribute${index}`, value: `value${index}` })),
    ],
    supply: 5_000,
    priceFanTokens: 0,
  });

  assert.equal(payload.conversation_id?.length, 80);
  assert.equal(payload.template_id?.length, 64);
  assert.equal(payload.visual_style, "cinematic");
  assert.ok(payload.title.length >= 2 && payload.title.length <= 100);
  assert.ok(payload.story_summary.length >= 10 && payload.story_summary.length <= 1500);
  assert.ok(payload.description.length >= 10 && payload.description.length <= 1000);
  assert.ok(payload.image_prompt.length >= 10 && payload.image_prompt.length <= 2500);
  assert.equal(payload.reference_image_urls.length, 6);
  assert.equal(new Set(payload.reference_image_urls).size, payload.reference_image_urls.length);
  assert.equal(payload.suggested_attributes.length, 8);
  assert.equal(payload.supply, 1_000);
  assert.equal(payload.price_fan_tokens, 1);
});

test("forge analysis rejects an unhosted oversized image before sending a 422 request", () => {
  assert.throws(() => buildForgeAnalyzePayload({
    visualStyle: "cinematic",
    title: "Scene version",
    storySummary: "A complete fan story summary, including the subject and the mood.",
    description: "A fan NFT collectible with complete visual information.",
    imagePrompt: "Preserve the complete composition and warm cinematic lighting.",
    imageUrl: `data:image/png;base64,${"a".repeat(3_000)}`,
    referenceImageUrls: [],
    suggestedAttributes: [],
    supply: 10,
    priceFanTokens: 10,
  }), /hosting/);
});

test("forge strategy validation errors become actionable tooltip text", () => {
  assert.equal(
    forgeStrategyTooltipText("supply: Input should be less than or equal to 1000"),
    "Supply cannot exceed 1000. Please update it and try again.",
  );
  assert.equal(
    forgeStrategyTooltipText("price_fan_tokens: Input should be greater than or equal to 1"),
    "Price cannot be less than 1 FAN. Please update it and try again.",
  );
});
