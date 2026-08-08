type PublicAttribute = { trait_type: string; value: string };

type ForgeAnalyzeInput = {
  conversationId?: string | null;
  templateId?: string | null;
  visualStyle: string;
  title: string;
  storySummary: string;
  description: string;
  imagePrompt: string;
  imageUrl: string;
  referenceImageUrls: string[];
  suggestedAttributes: PublicAttribute[];
  supply: number;
  priceFanTokens: number;
};

const normalizeText = (value: string, fallback: string, minimum: number, maximum: number) => {
  const trimmed = value.trim();
  const completed = trimmed.length >= minimum
    ? trimmed
    : trimmed
      ? `${trimmed}。${fallback}`
      : fallback;
  return completed.slice(0, maximum);
};

const clampInteger = (value: number, minimum: number, maximum: number) => {
  const integer = Number.isFinite(value) ? Math.round(value) : minimum;
  return Math.max(minimum, Math.min(maximum, integer));
};

export function buildForgeAnalyzePayload(input: ForgeAnalyzeInput) {
  const imageUrl = input.imageUrl.trim();
  const isRemoteImage = imageUrl.startsWith("http://") || imageUrl.startsWith("https://");
  const isTemporaryImage = imageUrl.startsWith("data:image/") && imageUrl.includes(";base64,");
  if (!isRemoteImage && !isTemporaryImage) {
    throw new Error("The current image is unavailable. Please regenerate or upload it again before analyzing.");
  }
  if (isRemoteImage && imageUrl.length > 2_048) {
    throw new Error("The current image's hosting address is invalid. Please regenerate or upload it again before analyzing.");
  }
  if (isTemporaryImage && imageUrl.length > 7_000_000) {
    throw new Error("The current temporary image is too large. Please regenerate a smaller image before analyzing.");
  }

  const referenceImageUrls = Array.from(new Set(input.referenceImageUrls.map((item) => item.trim())))
    .filter((item) => (item.startsWith("http://") || item.startsWith("https://")) && item.length <= 2_048)
    .slice(0, 6);
  const suggestedAttributes = input.suggestedAttributes
    .map((item) => ({ trait_type: item.trait_type.trim().slice(0, 60), value: item.value.trim().slice(0, 120) }))
    .filter((item) => item.trait_type && item.value)
    .slice(0, 8);

  return {
    conversation_id: input.conversationId?.trim().slice(0, 80) || null,
    template_id: input.templateId?.trim().slice(0, 64) || null,
    visual_style: normalizeText(input.visualStyle, "cinematic", 2, 80),
    title: normalizeText(input.title, "Untitled NFT", 2, 100),
    story_summary: normalizeText(input.storySummary, "This is a fan NFT creation memory still taking shape.", 10, 1_500),
    description: normalizeText(input.description, "This piece is being prepared as a collectible fan NFT.", 10, 1_000),
    image_prompt: normalizeText(
      input.imagePrompt,
      "Preserve the complete artwork, composition, palette, materials and emotional atmosphere.",
      10,
      2_500,
    ),
    image_url: imageUrl,
    reference_image_urls: referenceImageUrls,
    suggested_attributes: suggestedAttributes,
    supply: clampInteger(input.supply, 1, 1_000),
    price_fan_tokens: clampInteger(input.priceFanTokens, 1, 1_000_000),
    forge_mode: "FOCUSED" as const,
    copyright_confirmed: false,
  };
}

export function forgeStrategyTooltipText(message: string) {
  const normalized = message.toLowerCase();
  if (normalized.includes("supply") && normalized.includes("less than or equal to 1000")) {
    return "Supply cannot exceed 1000. Please update it and try again.";
  }
  if (normalized.includes("supply") && normalized.includes("greater than or equal to 1")) {
    return "Supply cannot be less than 1. Please update it and try again.";
  }
  if (normalized.includes("price_fan_tokens") && normalized.includes("less than or equal to 1000000")) {
    return "Price cannot exceed 1,000,000 FAN. Please update it and try again.";
  }
  if (normalized.includes("price_fan_tokens") && normalized.includes("greater than or equal to 1")) {
    return "Price cannot be less than 1 FAN. Please update it and try again.";
  }
  return message.trim() || "Failed to update the mint parameters. Please check the supply and price.";
}
