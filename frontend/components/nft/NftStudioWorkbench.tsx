"use client";

import NiceModal from "@ebay/nice-modal-react";
import Image from "next/image";
import { useRouter } from "next/navigation";
import { useCallback, useEffect, useMemo, useRef, useState } from "react";
import {
  ArrowLeft,
  AlertTriangle,
  Bot,
  Check,
  ChevronRight,
  FileImage,
  ImagePlus,
  Layers3,
  LoaderCircle,
  MessageSquareText,
  Palette,
  Plus,
  Send,
  Sparkles,
  X,
} from "lucide-react";
import FanTokenAmount from "@/components/common/FanTokenAmount";
import MarkdownEditor from "@/components/community/MarkdownEditor";
import GlobalInfoModal from "@/components/modals/GlobalInfoModal";
import GlobalProcessModal, { hideGlobalProcessModal } from "@/components/modals/GlobalProcessModal";
import NftVisualTemplateModal from "@/components/nft/NftVisualTemplateModal";
import PublishConfirmModal from "@/components/nft/PublishConfirmModal";
import { useAuth } from "@/components/providers/AuthProvider";
import { api, uploadImage } from "@/lib/api/client";
import { apiErrorMessage } from "@/lib/api/errors";
import { buildForgeAnalyzePayload, forgeStrategyTooltipText } from "@/lib/nft/forge-request";
import type {
  FanNftAiDraft,
  FanNftCreateResponse,
  NftForgeSession,
  NftFragmentBalance,
  NftAgentChatResponse,
  NftAgentToolEvent,
  NftUploadedImageAnalysis,
  NftVisualStyle,
  NftVisualTemplate,
} from "@/lib/api/types";
import styles from "@/components/nft/NftStudioWorkbench.module.css";

type ChatMessage = { id: string; role: "agent" | "user"; content: string };
type ImageVersion = {
  id: string;
  image: string;
  label: string;
  turn: number;
  name: string;
  description: string;
  imagePrompt: string;
  attributes: Array<{ trait_type: string; value: string }>;
  forge: NftForgeSession | null;
};
const forgeDimensions = [
  ["originality", "Originality"],
  ["visual_quality", "Visual Quality"],
  ["fan_emotion", "Fan Emotion"],
  ["scarcity", "Collectible Scarcity"],
  ["community_potential", "Community Potential"],
] as const;

const copyrightDeclaration = "I confirm that I hold the publishing rights to this submission, and I agree that Fanora may publish it as public NFT metadata.";
const defaultTemplateId = "concert";
const welcomeMessage = `Which memory worth keeping do you want to start from?

You can start by telling me:
- A real experience, a personality you love, or what a song makes you imagine
- The image or emotion you most want to preserve
- Whether you want a ticket stub, badge, collector's card, or something else

If you need to call a tool, just say so:
- "Recommend a template for me"
- "Save the current version as a template"

Once the story and visual direction are ready, I'll generate the artwork automatically; you can also just say "generate image."`;

function getMessage(error: unknown) {
  return apiErrorMessage(error, "The creation node isn't responding right now. Please try again shortly.");
}

function waitForUi(ms: number) {
  return new Promise((resolve) => window.setTimeout(resolve, ms));
}

export default function NftStudioWorkbench() {
  const router = useRouter();
  const { user, status, refreshUser } = useAuth();
  const chatEndRef = useRef<HTMLDivElement | null>(null);
  const videoRef = useRef<HTMLVideoElement | null>(null);
  const defaultTemplateAppliedRef = useRef(false);
  const versionSelectionRequestRef = useRef(0);
  const strategyTooltipTimerRef = useRef<number | null>(null);
  const lastStrategyRequestRef = useRef<string | null>(null);
  const [templates, setTemplates] = useState<NftVisualTemplate[]>([]);
  const [visualStyles, setVisualStyles] = useState<NftVisualStyle[]>([]);
  const [templateId, setTemplateId] = useState("");
  const [styleId, setStyleId] = useState("");
  const [templateModalOpen, setTemplateModalOpen] = useState(false);
  const [templateLibraryLoading, setTemplateLibraryLoading] = useState(false);
  const [templateLibraryLoaded, setTemplateLibraryLoaded] = useState(false);
  const [conversationId, setConversationId] = useState<string | null>(null);
  const [messages, setMessages] = useState<ChatMessage[]>([
    { id: "welcome", role: "agent", content: welcomeMessage },
  ]);
  const [input, setInput] = useState("");
  const [summary, setSummary] = useState("");
  const [missingFields, setMissingFields] = useState<string[]>(["Event or subject", "Core visual", "Emotional focus"]);
  const [toolEvents, setToolEvents] = useState<NftAgentToolEvent[]>([]);
  const [imageGenerationRecommended, setImageGenerationRecommended] = useState(false);
  const [draft, setDraft] = useState<FanNftAiDraft | null>(null);
  const [name, setName] = useState("");
  const [description, setDescription] = useState("");
  const [descriptionImages, setDescriptionImages] = useState<string[]>([]);
  const [price, setPrice] = useState(10);
  const [supply, setSupply] = useState(10);
  const [forgeSession, setForgeSession] = useState<NftForgeSession | null>(null);
  const [fragments, setFragments] = useState<NftFragmentBalance | null>(null);
  const [publishConfirmOpen, setPublishConfirmOpen] = useState(false);
  const [referenceImages, setReferenceImages] = useState<string[]>([]);
  const [versions, setVersions] = useState<ImageVersion[]>([]);
  const [selectedVersionId, setSelectedVersionId] = useState<string | null>(null);
  const [busy, setBusy] = useState<"chat" | "reference" | "upload" | "strategy" | "publish" | null>(null);
  const [notice, setNotice] = useState<string | null>(null);
  const [strategyTooltip, setStrategyTooltip] = useState<string | null>(null);

  const dismissStrategyTooltip = useCallback(() => {
    if (strategyTooltipTimerRef.current) window.clearTimeout(strategyTooltipTimerRef.current);
    strategyTooltipTimerRef.current = null;
    setStrategyTooltip(null);
  }, []);

  const showStrategyTooltip = useCallback((message: string) => {
    if (strategyTooltipTimerRef.current) window.clearTimeout(strategyTooltipTimerRef.current);
    setStrategyTooltip(message);
    strategyTooltipTimerRef.current = window.setTimeout(() => {
      setStrategyTooltip(null);
      strategyTooltipTimerRef.current = null;
    }, 6_000);
  }, []);

  useEffect(() => () => {
    if (strategyTooltipTimerRef.current) window.clearTimeout(strategyTooltipTimerRef.current);
  }, []);

  const selectedTemplate = useMemo(
    () => templates.find((item) => item.id === templateId) ?? templates[0],
    [templateId, templates],
  );
  const selectedStyle = useMemo(
    () => visualStyles.find((item) => item.id === styleId) ?? visualStyles[0],
    [styleId, visualStyles],
  );
  const selectedVersion = versions.find((item) => item.id === selectedVersionId) ?? versions.at(-1);
  const previewImage = selectedVersion?.image ?? null;

  useEffect(() => {
    if (status === "anonymous") router.replace("/login");
    if (status === "authenticated" && user && !user.is_official_member) router.replace("/membership/join");
  }, [router, status, user]);

  const loadStudioState = useCallback(async () => {
    try {
      const [styleResponse, fragmentResponse, templateResponse] = await Promise.all([
        api.get<NftVisualStyle[]>("/nft/creations/agent/styles"),
        api.get<NftFragmentBalance>("/nft/fragments/me"),
        api.get<NftVisualTemplate[]>("/nft/creations/agent/templates"),
      ]);
      setVisualStyles(styleResponse.data);
      setFragments(fragmentResponse.data);
      setStyleId((current) => current || styleResponse.data[0]?.id || "");
      setTemplates(templateResponse.data);
      setTemplateLibraryLoaded(true);
      const defaultTemplate = templateResponse.data.find((item) => item.id === defaultTemplateId) ?? templateResponse.data[0];
      if (defaultTemplate && !defaultTemplateAppliedRef.current) {
        defaultTemplateAppliedRef.current = true;
        setTemplateId(defaultTemplate.id);
        setReferenceImages(defaultTemplate.reference_image_urls);
        setInput((current) => current || `Using visual template "${defaultTemplate.name}": ${defaultTemplate.prompt}`);
      }
    } catch (error) {
      setNotice(getMessage(error));
    }
  }, []);

  useEffect(() => {
    if (status === "authenticated" && user?.is_official_member) void loadStudioState();
  }, [loadStudioState, status, user?.is_official_member]);

  const openTemplateLibrary = async () => {
    if (templateLibraryLoaded) {
      setTemplateModalOpen(true);
      return;
    }
    if (templateLibraryLoading) return;
    setTemplateLibraryLoading(true);
    setNotice(null);
    try {
      const response = await api.get<NftVisualTemplate[]>("/nft/creations/agent/templates");
      setTemplates(response.data);
      setTemplateLibraryLoaded(true);
      setTemplateId((current) => current || response.data[0]?.id || defaultTemplateId);
      setTemplateModalOpen(true);
    } catch (error) {
      setNotice(apiErrorMessage(error, "Failed to load the visual template library. Please try again shortly."));
    } finally {
      setTemplateLibraryLoading(false);
    }
  };

  useEffect(() => {
    chatEndRef.current?.scrollIntoView({ behavior: "smooth", block: "nearest" });
  }, [messages, busy]);

  const selectTemplate = (template: NftVisualTemplate) => {
    setTemplateId(template.id);
    setReferenceImages(template.reference_image_urls);
    setInput(`Using visual template "${template.name}": ${template.prompt}`);
    setNotice(`Applied "${template.name}" — the input box now has the latest template prompt, and ${template.reference_image_urls.length} reference image(s) have been loaded.`);
  };

  const sendMessage = async (messageOverride?: string) => {
    const message = (messageOverride ?? input).trim();
    if (!message || busy) return;
    const userMessage: ChatMessage = { id: `user-${Date.now()}`, role: "user", content: message };
    setMessages((current) => [...current, userMessage]);
    setInput("");
    setBusy("chat");
    setNotice(null);
    try {
      const response = await api.post<NftAgentChatResponse>("/nft/creations/agent/chat", {
        conversation_id: conversationId,
        message,
        template_id: selectedTemplate?.id || templateId || defaultTemplateId,
        visual_style: selectedStyle?.id || styleId,
        reference_image_urls: referenceImages,
      }, { timeout: 180_000 });
      const result = response.data;
      setConversationId(result.conversation_id);
      const templateWasRecommended = result.tool_events.some(
        (event) => event.tool === "select_visual_template" && event.status === "completed",
      );
      if (templateWasRecommended) {
        setTemplateId(result.template.id);
        setReferenceImages(result.template.reference_image_urls);
      }
      if (result.saved_template) {
        setTemplates((current) => current.some((item) => item.id === result.saved_template?.id)
          ? current
          : [result.saved_template!, ...current]);
      }
      setMessages((current) => [...current, { id: `agent-${Date.now()}`, role: "agent", content: result.assistant_message }]);
      setSummary(result.story_summary);
      setMissingFields(result.missing_fields);
      setToolEvents(result.tool_events);
      setImageGenerationRecommended(result.image_generation_recommended);
      if (result.draft) {
        setDraft(result.draft);
        setName(result.draft.name);
        setDescription(result.draft.description);
        if (result.image_generated && result.draft.image_data_url) {
          const imageUrl = result.draft.image_data_url;
          const pendingVersionId = `generation-${Date.now()}`;
          setVersions((current) => [
            ...current,
            {
              id: pendingVersionId,
              image: imageUrl,
              label: `VERSION ${String(current.length + 1).padStart(2, "0")}`,
              turn: current.length + 1,
              name: result.draft!.name,
              description: result.draft!.description,
              imagePrompt: result.draft!.image_prompt,
              attributes: result.draft!.suggested_attributes,
              forge: null,
            },
          ]);
          setSelectedVersionId(pendingVersionId);
          setForgeSession(null);
          const response = await api.post<NftForgeSession>("/nft/forge/analyze", buildForgeAnalyzePayload({
            conversationId: result.conversation_id,
            templateId: result.template.id,
            visualStyle: selectedStyle?.id || styleId,
            title: result.draft.name,
            storySummary: result.story_summary,
            description: result.draft.description,
            imagePrompt: result.draft.image_prompt,
            imageUrl,
            referenceImageUrls: referenceImages,
            suggestedAttributes: result.draft.suggested_attributes,
            supply,
            priceFanTokens: price,
          }), { timeout: 120_000 });
          applyForge(response.data, pendingVersionId);
          setNotice(`Artwork generated and the five-dimension analysis is complete. Recommended supply: ${response.data.supply}, price: ${response.data.price_fan_tokens} FAN.`);
        } else if (result.image_generation_recommended) {
          setNotice("The visual direction is ready. You can keep adding detail, or just say \"generate image.\"");
        } else {
          setNotice("This turn updated the story, name, and description; the artwork was not regenerated.");
        }
      }
    } catch (error) {
      setNotice(getMessage(error));
    } finally {
      setBusy(null);
    }
  };

  const applyForge = useCallback((forge: NftForgeSession, pendingVersionId?: string) => {
    setForgeSession(forge);
    setSupply(forge.supply);
    setPrice(forge.price_fan_tokens);
    setFragments((current) => current ? { ...current, balance: forge.fragment_balance, stable_credits: forge.stable_credits, focused_credits: forge.focused_credits } : current);
    setVersions((current) => {
      const pendingVersion = pendingVersionId ? current.find((item) => item.id === pendingVersionId) : null;
      const withoutPending = pendingVersionId ? current.filter((item) => item.id !== pendingVersionId) : current;
      const next = [...withoutPending];
      forge.generated_versions.forEach((version) => {
        const existingIndex = next.findIndex((item) => item.id === version.id);
        const existing = existingIndex >= 0 ? next[existingIndex] : null;
        const item: ImageVersion = {
          id: version.id,
          image: version.url,
          label: existing?.label || pendingVersion?.label || `VERSION ${String(next.length + 1).padStart(2, "0")}`,
          turn: existing?.turn || pendingVersion?.turn || next.length + 1,
          name: version.name || forge.title,
          description: version.description || forge.story_summary,
          imagePrompt: version.image_prompt || forge.image_prompt,
          attributes: version.attributes || forge.suggested_attributes,
          forge,
        };
        if (existingIndex >= 0) next[existingIndex] = item;
        else next.push(item);
      });
      return next;
    });
    setSelectedVersionId(forge.selected_version_id);
    const selected = forge.generated_versions.find((item) => item.id === forge.selected_version_id) ?? forge.generated_versions.at(-1);
    if (selected) {
      setName(selected.name || forge.title);
      setDescription(selected.description || forge.story_summary);
      setDraft((current) => current ? { ...current, image_prompt: selected.image_prompt || current.image_prompt, suggested_attributes: selected.attributes || current.suggested_attributes } : current);
    }
  }, []);

  const selectVersion = async (version: ImageVersion) => {
    const requestId = ++versionSelectionRequestRef.current;
    setSelectedVersionId(version.id);
    setName(version.name);
    setDescription(version.description);
    setDraft((current) => current ? {
      ...current,
      image_prompt: version.imagePrompt,
      suggested_attributes: version.attributes,
    } : current);
    if (version.forge) {
      setForgeSession(version.forge);
      setSupply(version.forge.supply);
      setPrice(version.forge.price_fan_tokens);
      try {
        const response = await api.get<NftForgeSession>(`/nft/forge/${version.forge.id}`);
        if (requestId === versionSelectionRequestRef.current) applyForge(response.data);
      } catch (error) {
        if (requestId === versionSelectionRequestRef.current) {
          setNotice(apiErrorMessage(error, "Failed to read version status; the current local version has been kept."));
        }
      }
    } else {
      setForgeSession(null);
      setNotice("This version hasn't completed Forge analysis yet. Please regenerate or re-upload this image and try again.");
    }
  };

  useEffect(() => {
    if (!forgeSession || busy || forgeSession.status === "FORGING" || forgeSession.status === "PUBLISHED") return;
    if (forgeSession.supply === supply && forgeSession.price_fan_tokens === price) return;
    const strategyRequestKey = `${forgeSession.id}:${supply}:${price}`;
    if (lastStrategyRequestRef.current === strategyRequestKey) return;
    const timer = window.setTimeout(async () => {
      lastStrategyRequestRef.current = strategyRequestKey;
      setBusy("strategy");
      try {
        const response = await api.patch<NftForgeSession>(`/nft/forge/${forgeSession.id}/strategy`, {
          supply,
          price_fan_tokens: price,
          forge_mode: forgeSession.forge_mode,
        });
        applyForge(response.data);
      } catch (error) {
        showStrategyTooltip(forgeStrategyTooltipText(apiErrorMessage(error, "Failed to update issuance parameters. Please check the supply and price.")));
      } finally {
        setBusy(null);
      }
    }, 450);
    return () => window.clearTimeout(timer);
  }, [applyForge, busy, forgeSession, price, showStrategyTooltip, supply]);

  const uploadReferences = async (files: FileList | null) => {
    const selected = Array.from(files || []);
    if (!selected.length) return;
    if (referenceImages.length + selected.length > 6) { setNotice("You can use up to 6 reference images."); return; }
    setBusy("reference");
    setNotice(null);
    try {
      const urls = await Promise.all(selected.map((file) => uploadImage(file)));
      setReferenceImages((current) => [...current, ...urls]);
      setNotice("Reference images uploaded and will be used in the next generation round.");
    } catch (error) {
      setNotice(apiErrorMessage(error, "Failed to upload reference images."));
    } finally {
      setBusy(null);
    }
  };

  const uploadCabinetImage = async (files: FileList | null) => {
    const file = files?.[0];
    if (!file || busy) return;
    if (!selectedStyle) {
      setNotice("Please wait for the visual styles to finish loading first.");
      return;
    }
    setBusy("upload");
    setNotice("Uploading image to the NFT gallery...");
    let pendingVersionId: string | null = null;
    try {
      const imageUrl = await uploadImage(file);
      pendingVersionId = `upload-${Date.now()}`;
      setVersions((current) => [
        ...current,
        {
          id: pendingVersionId!,
          image: imageUrl,
          label: `UPLOAD ${String(current.length + 1).padStart(2, "0")}`,
          turn: current.length + 1,
          name: "AI is naming it",
          description: "The image has entered the version cabinet and is undergoing visual understanding and five-dimension analysis.",
          imagePrompt: "Analyze the uploaded NFT artwork as the visual source of truth.",
          attributes: [{ trait_type: "Source", value: "Creator upload" }],
          forge: null,
        },
      ]);
      setSelectedVersionId(pendingVersionId);
      setForgeSession(null);
      setName("AI is naming it");
      setDescription("The image has entered the version cabinet and is undergoing visual understanding and five-dimension analysis.");
      setReferenceImages((current) => [imageUrl, ...current.filter((item) => item !== imageUrl)].slice(0, 6));
      setNotice("The image is now shown in the NFT gallery. AI is generating the name and description, and running the five-dimension analysis...");

      const metadataResponse = await api.post<NftUploadedImageAnalysis>(
        "/nft/creations/agent/analyze-upload",
        {
          image_url: imageUrl,
          template_id: selectedTemplate?.id || templateId || defaultTemplateId,
          visual_style: selectedStyle.id,
        },
        { timeout: 120_000 },
      );
      const metadata = metadataResponse.data;
      const uploadedDraft: FanNftAiDraft = {
        name: metadata.name,
        description: metadata.description,
        theme: metadata.theme,
        image_prompt: metadata.image_prompt,
        suggested_attributes: metadata.suggested_attributes,
        image_data_url: imageUrl,
        metadata_source: metadata.metadata_source,
        image_source: "not_requested",
        degraded: metadata.degraded,
        image_error: null,
        prompt_version: metadata.prompt_version,
      };
      setDraft(uploadedDraft);
      setName(metadata.name);
      setDescription(metadata.description);
      setSummary(metadata.story_summary);
      setMissingFields([]);
      setImageGenerationRecommended(false);
      setVersions((current) => current.map((version) => version.id === pendingVersionId ? {
        ...version,
        name: metadata.name,
        description: metadata.description,
        imagePrompt: metadata.image_prompt,
        attributes: metadata.suggested_attributes,
      } : version));
      setMessages((current) => [...current, {
        id: `agent-upload-${Date.now()}`,
        role: "agent",
        content: `Recognized the uploaded image and named it "${metadata.name}." Finishing up the five-dimension score, recommended supply, and FAN price.`,
      }]);
      setToolEvents([
        {
          tool: "analyze_uploaded_nft_image",
          status: metadata.degraded ? "degraded" : "completed",
          summary: metadata.degraded ? "The vision model is temporarily unavailable; basic metadata was generated using rules instead" : "The vision model generated the name, description, and artwork prompt",
        },
      ]);

      const forgeReferences = [imageUrl, ...referenceImages.filter((item) => item !== imageUrl)].slice(0, 6);
      const forgeResponse = await api.post<NftForgeSession>("/nft/forge/analyze", buildForgeAnalyzePayload({
        conversationId,
        templateId: selectedTemplate?.id || templateId || defaultTemplateId,
        visualStyle: selectedStyle.id,
        title: metadata.name,
        storySummary: metadata.story_summary,
        description: metadata.description,
        imagePrompt: metadata.image_prompt,
        imageUrl,
        referenceImageUrls: forgeReferences,
        suggestedAttributes: metadata.suggested_attributes,
        supply,
        priceFanTokens: price,
      }), { timeout: 120_000 });
      applyForge(forgeResponse.data, pendingVersionId);
      setToolEvents((current) => [...current, {
        tool: "analyze_memory_forge",
        status: "completed",
        summary: "Completed the AI five-dimension score and issuance recommendation based on the uploaded image",
      }]);
      setNotice(`"${metadata.name}" analysis complete. Recommended supply: ${forgeResponse.data.supply}, price: ${forgeResponse.data.price_fan_tokens} FAN.`);
    } catch (error) {
      setNotice(apiErrorMessage(error, pendingVersionId
        ? "The image has been saved to the version cabinet, but AI analysis failed. Please try again shortly."
        : "Image upload failed. Please try again shortly."));
    } finally {
      setBusy(null);
    }
  };

  const publish = async () => {
    if (!previewImage || !draft || !forgeSession || busy) return;
    const artifactName = name.trim() || draft.name || "Fanora NFT";
    setPublishConfirmOpen(false);
    setBusy("publish");
    setNotice(null);
    void NiceModal.show(GlobalProcessModal, {
      title: "Publishing and minting NFT",
      message: "The issuance check has been submitted. Deducting FAN, writing to IPFS, and connecting to Monad to complete NFT minting.",
      eyebrow: "MONAD TRANSACTION",
      gifUrl: null,
      phase: "processing",
      progressKind: "publish",
      artifactName,
      imageUrl: previewImage,
    });
    try {
      let preparedForge = forgeSession;
      if (preparedForge.supply !== supply || preparedForge.price_fan_tokens !== price) {
        try {
          const strategy = await api.patch<NftForgeSession>(`/nft/forge/${preparedForge.id}/strategy`, {
            supply,
            price_fan_tokens: price,
            forge_mode: preparedForge.forge_mode,
          });
          preparedForge = strategy.data;
          applyForge(preparedForge);
        } catch (error) {
          await hideGlobalProcessModal().catch(() => undefined);
          setBusy(null);
          showStrategyTooltip(forgeStrategyTooltipText(apiErrorMessage(error, "Failed to update issuance parameters. Please check the supply and price.")));
          return;
        }
      }
      const endpoint = preparedForge.latest_attempt ? "retry" : "start";
      const forgeResponse = await api.post<NftForgeSession>(`/nft/forge/${preparedForge.id}/${endpoint}`, {
        idempotency_key: `publish:${preparedForge.id}:${Date.now()}`,
        use_fragment_credit: false,
      });
      applyForge(forgeResponse.data);
      void refreshUser().catch(() => undefined);
      if (forgeResponse.data.status === "FAILED" || forgeResponse.data.status === "ERROR") {
        await hideGlobalProcessModal().catch(() => undefined);
        setBusy(null);
        const isFailed = forgeResponse.data.status === "FAILED";
        void NiceModal.show(GlobalInfoModal, {
          title: isFailed ? "NFT issuance check did not pass" : "NFT issuance encountered an error",
          message: isFailed
            ? `The artwork and story have been kept, and you received 1 Memory Fragment. You now have ${forgeResponse.data.fragment_balance} Fragment(s) total. You can adjust the issuance parameters and try again.`
            : `This attempt was not counted as a failed issuance; the fee has been automatically refunded, and the artwork remains on the creation desk.${forgeResponse.data.latest_attempt?.error_message ? `\n${forgeResponse.data.latest_attempt.error_message}` : ""}`,
          tone: isFailed ? "warning" : "error",
          eyebrow: isFailed ? "FORGE FAILED" : "PUBLISH ERROR",
          confirmLabel: "Back to artwork",
        });
        return;
      }
      const response = await api.post<FanNftCreateResponse>("/nft/creations", {
        forge_session_id: forgeResponse.data.id,
        name: name.trim(),
        description: description.trim(),
        theme: selectedTemplate?.name ?? draft.theme,
        price_fan_tokens: price,
        max_supply: supply,
        public_attributes: draft.suggested_attributes,
        copyright_declaration: copyrightDeclaration,
        image_data_url: previewImage,
        story_image_urls: descriptionImages,
      });
      void refreshUser().catch(() => undefined);
      void NiceModal.show(GlobalProcessModal, {
        title: "NFT minting complete",
        message: "The image and metadata have been written to IPFS, and Monad has confirmed the limited-edition NFT creation transaction.",
        eyebrow: "MONAD TRANSACTION",
        gifUrl: null,
        phase: "complete",
        progressKind: "publish",
        artifactName: response.data.listing.name,
        imageUrl: response.data.listing.image_url || previewImage,
      });
      await waitForUi(1200);
      await hideGlobalProcessModal().catch(() => undefined);
      setBusy(null);
      await NiceModal.show(GlobalInfoModal, {
        title: `${response.data.listing.name} minted successfully`,
        message: "The image and metadata have been written to IPFS, and the limited-edition NFT has been created on Monad and added to the NFT Gallery.",
        tone: "success",
        eyebrow: "NFT MINTED",
        imageUrl: response.data.listing.image_url || previewImage,
        imageAlt: response.data.listing.name,
        celebrate: true,
        celebrationDurationMs: 4_000,
        actionLabel: "View NFT on-chain",
        actionUrl: response.data.listing.explorer_url,
        confirmLabel: "Go to NFT Gallery",
      });
      router.push("/collections");
    } catch (error) {
      await hideGlobalProcessModal().catch(() => undefined);
      setBusy(null);
      void NiceModal.show(GlobalInfoModal, {
        title: "NFT publishing did not complete",
        message: getMessage(error),
        tone: "error",
        eyebrow: "PUBLISH ERROR",
        confirmLabel: "Back to creation desk to retry",
      });
    }
  };

  const resetSession = () => {
    setConversationId(null);
    setMessages([{ id: `welcome-${Date.now()}`, role: "agent", content: welcomeMessage }]);
    setSummary(""); setDraft(null); setName(""); setDescription(""); setDescriptionImages([]); setVersions([]); setSelectedVersionId(null); setImageGenerationRecommended(false); setForgeSession(null); setPublishConfirmOpen(false);
  };

  if (status !== "authenticated" || !user?.is_official_member) {
    return <main className={styles.loading}><LoaderCircle className="h-7 w-7 animate-spin" /> Verifying creator identity</main>;
  }

  return (
    <main className={styles.stage}>
      <video ref={videoRef} className={styles.videoBackground} autoPlay muted loop playsInline preload="auto" aria-hidden="true" onCanPlay={() => void videoRef.current?.play()} onEnded={() => { if (videoRef.current) { videoRef.current.currentTime = 0; void videoRef.current.play(); } }}><source src="https://fanora-1251127085.cos.ap-guangzhou.myqcloud.com/bg.mp4" type="video/mp4" /></video>
      <div className={styles.videoOverlay} aria-hidden="true" />
      <div className={styles.grid} aria-hidden="true" />
      <div className={styles.scanlines} aria-hidden="true" />

      <header className={styles.hudHeader}>
        <button type="button" onClick={() => router.push("/collections")} className={styles.iconButton} title="Back to Gallery"><ArrowLeft /></button>
        <div className="min-w-0"><p>FANORA CORE // MEMORY SYNTHESIS</p><h1 className={styles.typewriter}>Let every round of conversation bring the artwork closer to the memory in your heart.</h1></div>
        <div className={styles.headerStatus}><span><i /> AGENT ONLINE</span><span className={styles.fragmentHud}>FRAGMENT {fragments?.balance ?? 0}</span><FanTokenAmount amount={user.fan_token_balance} showSymbol /></div>
      </header>

      {notice ? <div role="status" className={styles.notice}>{notice}<button type="button" onClick={() => setNotice(null)} aria-label="Dismiss notice"><X /></button></div> : null}

      <div className={styles.workspace}>
        <aside className={styles.leftSidebar}>
          <div className={styles.panelHeader}><span><Layers3 /> Inspiration Setup</span><small>ASSET NODE</small></div>
          <button type="button" className={styles.templateSelector} onClick={() => void openTemplateLibrary()} disabled={templateLibraryLoading}>
            {selectedTemplate ? <span className={styles.selectedTemplateImage}><Image src={selectedTemplate.preview_image_url} alt={selectedTemplate.name} fill sizes="72px" className="object-cover" /></span> : <span className={styles.selectedTemplateImage}><ImagePlus /></span>}
            <span><small>Visual Template Library</small><strong>{templateLibraryLoading ? "Loading templates" : selectedTemplate?.name || "Select a template"}</strong><em>{selectedTemplate?.description || "Click to load templates and reference images"}</em></span>{templateLibraryLoading ? <LoaderCircle className="animate-spin" /> : <ChevronRight />}
          </button>
          <button type="button" className={styles.manageTemplates} onClick={() => void openTemplateLibrary()} disabled={templateLibraryLoading}>{templateLibraryLoading ? <LoaderCircle className="animate-spin" /> : <Plus />} Browse or create visual templates</button>

          <p className={styles.sectionLabel}><Palette /> Visual Style</p>
          <div className={styles.styleList}>{visualStyles.map((item) => <button key={item.id} type="button" onClick={() => setStyleId(item.id)} className={styleId === item.id ? styles.styleActive : ""}><strong>{item.name}</strong><span>{item.description}</span></button>)}</div>

          <div className={styles.referenceHeader}><span><FileImage /> Reference Images</span><label><ImagePlus /> Add<input type="file" accept="image/jpeg,image/png,image/webp,image/gif" multiple onChange={(event) => void uploadReferences(event.target.files)} /></label></div>
          <div className={styles.referenceStrip}>{referenceImages.map((url, index) => <div key={`${url}-${index}`}><Image src={url} alt={`Reference image ${index + 1}`} fill sizes="58px" className="object-cover" /><button type="button" aria-label={`Remove reference image ${index + 1}`} onClick={() => setReferenceImages((current) => current.filter((_, itemIndex) => itemIndex !== index))}><X /></button></div>)}{!referenceImages.length ? <span>Add up to 6 reference images for the next round</span> : null}</div>

          <div className={styles.sessionInfo}><span>Current session<strong>{conversationId ? conversationId.slice(0, 8) : "Waiting for input"}</strong></span><button type="button" onClick={resetSession}>New</button></div>
          <div className={styles.toolLog}><p>TOOL TRACE</p>{toolEvents.length ? toolEvents.map((event, index) => <div key={`${event.tool}-${index}`}><Check /><span>{event.tool}<small>{event.summary}</small></span></div>) : <span>The agent calls template, save, and image generation tools based on the story's state</span>}</div>
        </aside>

        <section className={styles.agentPanel}>
          <div className={styles.panelHeader}><span><Bot /> STORY & ART AGENT</span><small>AI co-creation, memory growth, artwork evolution</small></div>
          <div className={styles.chatStream}>{messages.map((message) => <div key={message.id} className={message.role === "agent" ? styles.agentMessage : styles.userMessage}><span>{message.role === "agent" ? <Image src="/img/agent/bot.webp" alt="Fanora Agent" width={22} height={22} className={styles.agentAvatar} /> : <MessageSquareText />}</span><p>{message.content}</p></div>)}{busy === "chat" ? <div className={styles.agentMessage}><span><Image src="/img/agent/bot.webp" alt="Fanora Agent" width={22} height={22} className={styles.agentAvatar} /></span><p className={styles.thinking}>Understanding this round's changes and updating the artwork state<i /><i /><i /></p></div> : null}<div ref={chatEndRef} /></div>
          {summary ? <div className={styles.storyState}><strong>Current story state</strong><p>{summary}</p></div> : null}
          <div className={styles.stateBar}><span>STATE</span>{missingFields.length ? missingFields.map((field) => <i key={field}>{field}</i>) : <i className={styles.readyState}><Check /> STORY LOCKED</i>}</div>
          <div className={styles.composer}><textarea value={input} onChange={(event) => setInput(event.target.value)} onKeyDown={(event) => { if (event.key === "Enter" && !event.shiftKey) { event.preventDefault(); void sendMessage(); } }} placeholder="Describe your story, or keep requesting changes to the name, visuals, style, materials, or description..." /><button type="button" onClick={() => void sendMessage()} disabled={!input.trim() || Boolean(busy)} title="Send to Agent">{busy === "chat" ? <LoaderCircle className="animate-spin" /> : <Send />}</button></div>
          <p className={styles.sendHint}>{imageGenerationRecommended ? "The visual direction is ready — the agent will generate it when appropriate, or you can just say \"generate image.\"" : "Keep telling the story or adjusting the visuals; the agent won't regenerate an image that hasn't changed."}</p>
        </section>

        <section className={styles.galleryPanel}>
          <div className={styles.panelHeader}><span><Sparkles /> NFT Gallery</span><small>LIVE PREVIEW</small></div>
          <div className={styles.cardWall}><div className={styles.ghostCardA} /><div className={styles.ghostCardB} /><div className={styles.nftCard}><span className={styles.photonA} /><span className={styles.photonB} />{previewImage ? <Image src={previewImage} alt={name || "NFT artwork preview"} fill unoptimized sizes="240px" className={styles.previewArtwork} /> : <div className={styles.emptyArtwork}><Sparkles /><strong>Waiting for the artwork to appear</strong><span>Once the story and visual direction are ready, the agent will generate the artwork automatically</span></div>}<div className={styles.lightScan} /></div></div>
          <div className={styles.collectionShelf}><div className={styles.cabinetHeader}><span>VERSION CABINET · {versions.length} VERSIONS</span><label className={styles.cabinetUpload}>{busy === "upload" ? <LoaderCircle className="animate-spin" /> : <ImagePlus />}<b>{busy === "upload" ? "AI analyzing" : "Upload image"}</b><input type="file" accept="image/jpeg,image/png,image/webp" disabled={Boolean(busy)} onChange={(event) => { void uploadCabinetImage(event.target.files); event.currentTarget.value = ""; }} /></label></div><div className={styles.cabinetVersions}>{versions.length ? versions.map((version) => <button key={version.id} type="button" onClick={() => void selectVersion(version)} className={selectedVersion?.id === version.id ? styles.versionActive : ""}><Image src={version.image} alt={version.label} fill unoptimized className="object-cover" /><em>{version.label}</em></button>) : <i>Upload an image or let the agent generate one — every result is saved here</i>}</div></div>
          <div className={styles.metadataForm}>
            <label>NFT Name<input value={name} onChange={(event) => setName(event.target.value)} placeholder="Refined by the agent each round; you can keep editing" /></label>
            <label className={styles.descriptionEditor}>Artwork Description<MarkdownEditor value={description} onChange={setDescription} maxLength={1000} imageUrls={descriptionImages} onImageUrlsChange={setDescriptionImages} onImageError={setNotice} compact /></label>
            <div className={styles.strategyFields}>
              {strategyTooltip ? <div role="alert" className={styles.strategyTooltip}><AlertTriangle /><span>{strategyTooltip}</span><button type="button" onClick={dismissStrategyTooltip} aria-label="Dismiss issuance parameter error"><X /></button><i aria-hidden="true" /></div> : null}
              <label>Supply<input type="number" min={1} max={1000} value={supply} onChange={(event) => { dismissStrategyTooltip(); setSupply(Number(event.target.value)); }} /></label>
              <label>Price (FAN)<input type="number" min={1} max={1000000} value={price} onChange={(event) => { dismissStrategyTooltip(); setPrice(Number(event.target.value)); }} /></label>
            </div>
          </div>
          {forgeSession ? <div className={styles.memoryForgeSummary}>
            <div><span>MEMORY FORGE</span><strong>AI Five-Dimension Analysis</strong></div>
            <div className={styles.forgeDimensionList}>
              {forgeDimensions.map(([key, label]) => {
                const score = Math.max(0, Math.min(100, forgeSession.analysis.dimensions[key] ?? 0));
                return <div key={key} className={styles.forgeDimension}>
                  <div className={styles.forgeDimensionMeta}><span>{label}</span><strong>{score}</strong></div>
                  <div className={styles.forgeDimensionTrack} role="progressbar" aria-label={label} aria-valuemin={0} aria-valuemax={100} aria-valuenow={score}><i style={{ width: `${score}%` }} /></div>
                </div>;
              })}
            </div>
            <dl>
              <div><dt>RareScore</dt><dd>{forgeSession.analysis.rare_score}</dd></div>
              <div><dt>Recommended Supply</dt><dd>{forgeSession.analysis.recommend_supply.default}</dd></div>
              <div><dt>Recommended Price</dt><dd>{forgeSession.analysis.recommend_price.default} FAN</dd></div>
              <div><dt>Issuance Success Rate</dt><dd>{Math.round(forgeSession.probability.success_rate)}%</dd></div>
              <div><dt>Check Cost</dt><dd>{forgeSession.probability.fan_cost} FAN</dd></div>
              <div><dt>Fragment</dt><dd>{forgeSession.fragment_balance}</dd></div>
            </dl>
          </div> : null}
          <div className={styles.publishSummary}><span>Written to IPFS and Monad once the issuance check passes</span><span>Publishing fee: 100 FAN</span><span>Get 1 Fragment if issuance fails</span></div>
          <button type="button" className={styles.publishButton} disabled={!previewImage || !name.trim() || !description.trim() || !forgeSession?.selected_version_id || !["ANALYZED", "FAILED", "ERROR"].includes(forgeSession.status) || Boolean(busy)} onClick={() => setPublishConfirmOpen(true)}>{busy === "publish" ? <><LoaderCircle className="animate-spin" /> Confirming issuance result</> : <><Check /> Confirm and Publish NFT</>}</button>
        </section>
      </div>

      <NftVisualTemplateModal open={templateModalOpen} templates={templates} selectedId={templateId} onClose={() => setTemplateModalOpen(false)} onSelect={selectTemplate} onCreated={(template) => setTemplates((current) => [template, ...current])} />
      <PublishConfirmModal
        open={publishConfirmOpen}
        successRate={Math.round(forgeSession?.probability.success_rate ?? 0)}
        forgeCost={forgeSession?.probability.fan_cost ?? 0}
        busy={busy === "publish"}
        onClose={() => setPublishConfirmOpen(false)}
        onConfirm={() => void publish()}
      />
    </main>
  );
}
