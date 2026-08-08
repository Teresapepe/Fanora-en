"use client";

import NiceModal from "@ebay/nice-modal-react";
import { Activity, AlertTriangle, Boxes, RadioTower, Sparkles, X } from "lucide-react";
import Image from "next/image";
import Link from "next/link";
import { useParams, useRouter } from "next/navigation";
import { useCallback, useEffect, useLayoutEffect, useMemo, useRef, useState } from "react";
import type { PhotoSwipeOptions } from "photoswipe";
import { Gallery, Item } from "react-photoswipe-gallery";
import FanTokenAmount from "@/components/common/FanTokenAmount";
import ImageGallery from "@/components/community/ImageGallery";
import MarkdownContent from "@/components/community/MarkdownContent";
import MarkdownEditor from "@/components/community/MarkdownEditor";
import GlobalInfoModal from "@/components/modals/GlobalInfoModal";
import GlobalProcessModal, { hideGlobalProcessModal } from "@/components/modals/GlobalProcessModal";
import UserIdentityLink from "@/components/profile/UserIdentityLink";
import { useAuth } from "@/components/providers/AuthProvider";
import { api } from "@/lib/api/client";
import { apiErrorMessage } from "@/lib/api/errors";
import type { FanNftAiDraft, FanNftCreateResponse, FanNftEngagement, FanNftListing, FanNftPurchaseResponse } from "@/lib/api/types";
import { resetNftTilt, updateNftTilt } from "@/components/nft/nftMotion";
import styles from "./FanNftMarket.module.css";

type MarketMode = "market" | "collection" | "item";
type MarketVariant = "page" | "drawer";

type PublishDraft = {
  name: string;
  description: string;
  theme: string;
  price_fan_tokens: number;
  max_supply: number;
  copyright_declaration: string;
  image_data_url: string;
};

type NftCategory = "recommended" | "co-create" | "story" | "music" | "discussion" | "favorites";

type ImageDimensions = {
  width: number;
  height: number;
};

const NFT_PAGE_SIZE = 50;

const nftCategories: Array<{ id: NftCategory; label: string }> = [
  { id: "recommended", label: "Recommended" },
  { id: "co-create", label: "Co-create" },
  { id: "story", label: "Story" },
  { id: "music", label: "Music" },
  { id: "discussion", label: "Discussion" },
  { id: "favorites", label: "My Favorites" },
];

const itemImageGalleryOptions: PhotoSwipeOptions = {
  bgOpacity: 0.92,
  closeOnVerticalDrag: true,
  showHideAnimationType: "fade",
  wheelToZoom: true,
  paddingFn: () => ({ top: 32, right: 24, bottom: 32, left: 24 }),
};

function errorText(error: unknown) {
  return apiErrorMessage(error, "The request didn't finish. Please try again.");
}

function purchaseErrorText(error: unknown) {
  const message = errorText(error);
  if (message === "You already own the creator side of this NFT") {
    return "You are the creator of this NFT and already own the creator-side asset, so you don't need to buy it again.";
  }
  return message;
}

function formatDate(value: string) {
  return new Intl.DateTimeFormat("en-US", { month: "short", day: "numeric" }).format(new Date(value));
}

function formatFullDate(value: string | null) {
  if (!value) return "Awaiting confirmation";
  return new Intl.DateTimeFormat("en-US", {
    year: "numeric",
    month: "short",
    day: "numeric",
    hour: "2-digit",
    minute: "2-digit",
  }).format(new Date(value));
}

function waitForUi(ms: number) {
  return new Promise((resolve) => window.setTimeout(resolve, ms));
}

function shortAddress(address: string | null) {
  if (!address) return "Awaiting on-chain confirmation";
  return `${address.slice(0, 8)}...${address.slice(-6)}`;
}

function shortHash(hash: string | null) {
  if (!hash) return "Awaiting transaction";
  return `${hash.slice(0, 10)}...${hash.slice(-8)}`;
}

function chainName(chainId: number) {
  return chainId === 10143 ? "Monad Testnet" : `Chain ${chainId}`;
}

async function fileToDataUrl(file: File) {
  return await new Promise<string>((resolve, reject) => {
    const reader = new FileReader();
    reader.onload = () => resolve(String(reader.result));
    reader.onerror = () => reject(reader.error);
    reader.readAsDataURL(file);
  });
}

function categoryText(item: FanNftListing) {
  return [
    item.name,
    item.description,
    item.theme,
    ...item.public_attributes.flatMap((attribute) => [attribute.trait_type, attribute.value]),
  ].join(" ").toLowerCase();
}

function itemMatchesCategory(item: FanNftListing, category: NftCategory) {
  if (category === "recommended") return true;
  if (category === "favorites") return item.favorited;
  const text = categoryText(item);
  // Keyword matching against NFT name/description/theme/attributes, which may still contain
  // Chinese content from existing listings; Chinese keywords intentionally left untranslated
  // alongside their English equivalents so matching keeps working for that data.
  if (category === "co-create") return /共创|collab|co-?create|creation|纪念卡/.test(text); // "共创"=co-create, "纪念卡"=commemorative card
  if (category === "story") return /故事|story|回忆|moment|journey/.test(text); // "故事"=story, "回忆"=memory
  if (category === "music") return /音乐|music|concert|演唱|歌|fear and dreams/.test(text); // "音乐"=music, "演唱"=performance/singing, "歌"=song
  return /讨论|discussion|talk|观点|评论/.test(text); // "讨论"=discussion, "观点"=opinion, "评论"=comment
}

function extractMarkdownImageUrls(markdown: string) {
  const urls: string[] = [];
  const pattern = /!\[[^\]]*]\(([^)\s]+)(?:\s+"[^"]*")?\)/g;
  let match: RegExpExecArray | null;
  while ((match = pattern.exec(markdown)) !== null) {
    urls.push(match[1]);
  }
  return Array.from(new Set(urls));
}

function uniqueImageUrls(urls: string[]) {
  return Array.from(new Set(urls.filter(Boolean)));
}

function stripMarkdown(markdown: string) {
  return markdown
    .replace(/!\[[^\]]*]\([^)]+\)/g, "")
    .replace(/\[([^\]]+)]\([^)]+\)/g, "$1")
    .replace(/[`*_>#-]/g, "")
    .replace(/\s+/g, " ")
    .trim();
}

function NftCard({
  item,
  index = 0,
  busy,
  selected = false,
  onLike,
  onOpen,
}: {
  item: FanNftListing;
  index?: number;
  busy?: boolean;
  selected?: boolean;
  onLike: (item: FanNftListing) => void;
  onOpen: (item: FanNftListing) => void;
}) {
  const soldOut = item.remaining_supply <= 0;
  const summary = stripMarkdown(item.description) || item.description;
  return (
    <article
      onPointerMove={updateNftTilt}
      onPointerLeave={resetNftTilt}
      onPointerCancel={resetNftTilt}
      onMouseLeave={resetNftTilt}
      className={`${styles.exhibitCard} nft-tilt-surface group community-reveal overflow-hidden rounded-lg border border-jacarta-100 bg-white shadow-sm dark:border-white/10 dark:bg-jacarta-700 ${selected ? "nft-flow-border" : ""}`}
      style={{ animationDelay: `${Math.min(index, 12) * 55}ms` }}
    >
      <span className={styles.cardScan} aria-hidden="true" />
      <span className={styles.cardCorners} aria-hidden="true" />
      <Link href={`/item/${item.id}`} onClick={(event) => { event.preventDefault(); event.currentTarget.blur(); onOpen(item); }} className="block">
        <div className="relative aspect-square overflow-hidden bg-jacarta-100 dark:bg-white/5">
          {item.image_url ? (
            <Image
              fill
              unoptimized
              src={item.image_url}
              alt={item.name}
              sizes="(max-width: 639px) 100vw, (max-width: 1023px) 50vw, 25vw"
              className="object-cover transition-transform duration-500 group-hover:scale-[1.04]"
            />
          ) : (
            <div className="flex h-full items-center justify-center text-sm text-jacarta-400">Awaiting image</div>
          )}
          <span className="absolute left-4 top-4 rounded-full bg-black/60 px-3 py-1 text-xs font-semibold text-white backdrop-blur">
            {soldOut ? "Sold out" : `${item.remaining_supply}/${item.max_supply}`}
          </span>
        </div>
      </Link>
      <div className="p-5">
        <div className={styles.authorLine}>
          <UserIdentityLink
            author={item.creator}
            avatarClassName="h-9 w-9 rounded-full"
            nameClassName="text-sm font-semibold text-jacarta-700 dark:text-white"
          />
          <span className={styles.authorLevel}>{item.creator.level}</span>
        </div>
        <Link href={`/item/${item.id}`} onClick={(event) => { event.preventDefault(); event.currentTarget.blur(); onOpen(item); }} className="mt-4 block">
          <h3 className="truncate font-display text-lg font-semibold text-jacarta-700 group-hover:text-accent dark:text-white">
            {item.name}
          </h3>
          <p className="mt-2 line-clamp-2 min-h-10 text-sm leading-5 text-jacarta-500 dark:text-jacarta-300">
            {summary}
          </p>
        </Link>
        <div className="mt-5 flex items-center justify-between gap-3 border-t border-jacarta-100 pt-4 dark:border-white/10">
          <div>
            {/* <p className="text-xs text-jacarta-400"></p> */}
            <FanTokenAmount amount={item.price_fan_tokens} showSymbol className="mt-1 font-semibold text-accent" />
          </div>
          <button
            type="button"
            onClick={() => onLike(item)}
            disabled={busy}
            aria-label={item.liked ? "Unlike NFT" : "Like NFT"}
            className={`inline-flex h-10 min-w-10 items-center justify-center gap-1 rounded-full border px-3 text-sm font-semibold transition-colors disabled:opacity-50 ${
              item.liked
                ? "border-red/30 bg-red/10 text-red"
                : "border-jacarta-100 bg-white text-jacarta-500 hover:border-red/30 hover:text-red dark:border-white/10 dark:bg-white/[.04] dark:text-white/65"
            }`}
          >
            <span aria-hidden="true" className="text-base leading-none">{item.liked ? "♥" : "♡"}</span>
            <span>{item.like_count}</span>
          </button>
        </div>
      </div>
    </article>
  );
}

export function LegacyPublishModal({
  open,
  onClose,
  onPublished,
}: {
  open: boolean;
  onClose: () => void;
  onPublished: (item: FanNftListing) => void;
}) {
  const { user, refreshUser } = useAuth();
  const publishFeeFanTokens = 100;
  const [rendered, setRendered] = useState(open);
  const [visible, setVisible] = useState(open);
  const [draft, setDraft] = useState<PublishDraft>({
    name: "",
    description: "",
    theme: "",
    price_fan_tokens: 10,
    max_supply: 10,
    copyright_declaration: "I confirm that I own the rights to publish this image and content, and I authorize Fanora to publish it as public NFT metadata.",
    image_data_url: "",
  });
  const [busy, setBusy] = useState(false);
  const [notice, setNotice] = useState<string | null>(null);
  const [storyImageUrls, setStoryImageUrls] = useState<string[]>([]);
  const [aiBrief, setAiBrief] = useState("");
  const [aiBusy, setAiBusy] = useState(false);
  const [aiAttributes, setAiAttributes] = useState<Array<{ trait_type: string; value: string }>>([]);
  const [referenceImageDataUrl, setReferenceImageDataUrl] = useState("");
  const [aiGeneratedImage, setAiGeneratedImage] = useState("");
  const [aiNotice, setAiNotice] = useState<string | null>(null);

  const showFormError = (title: string, detail: string) => {
    void NiceModal.show(GlobalInfoModal, {
      title,
      message: detail,
      tone: "error",
      eyebrow: "NFT FORM",
      confirmLabel: "Go back and edit",
    });
  };

  const selectImageFile = async (file: File, target: "nft" | "reference") => {
    if (!["image/png", "image/jpeg", "image/webp"].includes(file.type)) {
      showFormError("Unsupported image format", "Please choose a PNG, JPEG, or WebP image.");
      return;
    }
    if (file.size > 5 * 1024 * 1024) {
      showFormError("Image file too large", "The image can't exceed 5 MB. Please compress it before uploading.");
      return;
    }
    const imageDataUrl = await fileToDataUrl(file);
    if (target === "reference") setReferenceImageDataUrl(imageDataUrl);
    else setDraft((current) => ({ ...current, image_data_url: imageDataUrl }));
  };

  const generateAiDraft = async () => {
    const story = aiBrief.trim() || stripMarkdown(draft.description);
    const theme = draft.theme.trim();
    if (story.length < 10 || theme.length < 2) {
      showFormError("More info needed to generate", "Fill in the theme first, and describe the fan story or scene you'd like to preserve in at least 10 characters.");
      return;
    }
    setAiBusy(true);
    setAiNotice("Agent is generating an editable metadata draft and NFT image…");
    try {
      const response = await api.post<FanNftAiDraft>("/nft/creations/ai-draft", {
        theme,
        story,
        preferred_name: draft.name || null,
        visual_style: "premium music memorabilia, cinematic stage lighting, square collector-card composition",
        reference_notes: "preserve the emotion of the fan's personal story; do not use brand logos, watermarks, or legible text",
        reference_image_data_url: referenceImageDataUrl || null,
        generate_image: true,
      });
      const result = response.data;
      setDraft((current) => ({
        ...current,
        name: result.name,
        description: result.description,
        theme: result.theme,
      }));
      setAiGeneratedImage(result.image_data_url || "");
      setAiAttributes(result.suggested_attributes);
      setAiNotice(result.image_data_url
        ? "The AI draft and image have been generated. Please confirm the name, description, image, price, and supply before publishing."
        : `Metadata draft generated; ${result.image_error || "the image service is temporarily unavailable, please upload your own image."}`);
    } catch (error) {
      setAiNotice(null);
      showFormError("AI image wasn't generated", errorText(error));
    } finally {
      setAiBusy(false);
    }
  };

  useEffect(() => {
    if (open) {
      setRendered(true);
      const frame = window.setTimeout(() => setVisible(true), 10);
      return () => window.clearTimeout(frame);
    }
    setVisible(false);
    const timer = window.setTimeout(() => setRendered(false), 220);
    return () => window.clearTimeout(timer);
  }, [open]);

  const publish = async () => {
    if (!user) {
      showFormError("Please log in first", "Connect your wallet and log in before publishing a limited fan NFT.");
      return;
    }
    if (!user.is_official_member) {
      showFormError("Official membership required", "You need to be an official member to publish fan NFTs.");
      return;
    }
    if (user.fan_token_balance < publishFeeFanTokens) {
      showFormError("Insufficient available FAN", `Publishing an NFT requires ${publishFeeFanTokens} FAN.`);
      return;
    }
    if (draft.name.trim().length < 2) {
      showFormError("Please enter an NFT name", "The name must be at least 2 characters.");
      return;
    }
    if (draft.theme.trim().length < 2) {
      showFormError("Please enter a theme", "The theme or category must be at least 2 characters.");
      return;
    }
    if (stripMarkdown(draft.description).length < 2) {
      showFormError("Please enter the NFT story", "One sentence describing the fan story this piece preserves is enough.");
      return;
    }
    if (!draft.image_data_url) {
      showFormError("Please choose an NFT image", "Upload your own image, or click an AI-generated result to select it as the NFT image.");
      return;
    }
    if (!Number.isInteger(draft.price_fan_tokens) || draft.price_fan_tokens < 1) {
      showFormError("Invalid price", "The NFT price must be at least 1 FAN.");
      return;
    }
    if (!Number.isInteger(draft.max_supply) || draft.max_supply < 1 || draft.max_supply > 1000) {
      showFormError("Invalid supply", "The supply must be between 1 and 1000.");
      return;
    }
    if (draft.copyright_declaration.trim().length < 10) {
      showFormError("Please confirm the copyright declaration", "The copyright declaration must be at least 10 characters.");
      return;
    }
    setBusy(true);
    setNotice(null);
    void NiceModal.show(GlobalProcessModal, {
      title: "Publishing and minting NFT",
      message: "Uploading the image and metadata to IPFS and creating the limited on-chain asset. Other areas are temporarily unavailable until this completes.",
      eyebrow: "MONAD TRANSACTION",
      gifUrl: null,
      phase: "processing",
      progressKind: "publish",
      artifactName: draft.name || "Fanora NFT",
      imageUrl: draft.image_data_url,
    });
    try {
      const response = await api.post<FanNftCreateResponse>("/nft/creations", {
        ...draft,
        story_image_urls: storyImageUrls,
        public_attributes: aiAttributes.length ? aiAttributes : [{ trait_type: "Theme", value: draft.theme }],
      });
      setBusy(false);
      onPublished(response.data.listing);
      void refreshUser().catch(() => undefined);
      void hideGlobalProcessModal().catch(() => undefined);
      setNotice("The NFT has been published to Pinata and the limited on-chain asset has been created.");
      setDraft((current) => ({ ...current, name: "", description: "", theme: "", image_data_url: "" }));
      setStoryImageUrls([]);
      setAiAttributes([]);
      setAiBrief("");
      setReferenceImageDataUrl("");
      setAiGeneratedImage("");
      void NiceModal.show(GlobalInfoModal, {
        title: `Acquired ${response.data.listing.name}`,
        message: "The image and metadata have been written to IPFS, and the limited NFT has been created on Monad. You can now view the on-chain info on the NFT page.",
        tone: "success",
        eyebrow: "NFT MINTED",
        imageUrl: response.data.listing.image_url,
        imageAlt: response.data.listing.name,
        celebrate: true,
        celebrationDurationMs: 4_000,
        actionLabel: "View on-chain NFT",
        actionUrl: response.data.listing.explorer_url,
        confirmLabel: "Got it",
      });
    } catch (error) {
      await hideGlobalProcessModal();
      showFormError("NFT publish didn't complete", errorText(error));
    } finally {
      setBusy(false);
    }
  };

  if (!rendered) return null;

  return (
    <div
      className={`fixed inset-0 z-[1000] flex items-center justify-center bg-black/70 px-4 py-8 backdrop-blur-sm transition-opacity duration-200 ${
        visible ? "opacity-100" : "opacity-0"
      }`}
    >
      <section
        className={`relative max-h-[90vh] w-full max-w-5xl overflow-y-auto rounded-lg border border-jacarta-100 bg-white p-6 shadow-2xl transition-all duration-200 dark:border-white/10 dark:bg-jacarta-800 ${
          visible ? "translate-y-0 scale-100 opacity-100" : "translate-y-3 scale-95 opacity-0"
        }`}
      >
        <button
          type="button"
          onClick={onClose}
          disabled={busy}
          aria-label="Close publish NFT dialog"
          className="absolute right-4 top-4 z-10 grid h-11 w-11 place-items-center rounded-full border border-jacarta-200 bg-white text-2xl font-semibold leading-none text-jacarta-700 shadow-md transition-colors hover:border-accent hover:bg-accent hover:text-white disabled:cursor-not-allowed disabled:opacity-40 dark:border-white/15 dark:bg-white/[.08] dark:text-white/85"
        >
          <span aria-hidden="true" className="block leading-none">×</span>
        </button>

        <div className="flex flex-wrap items-center justify-between gap-4 pr-10">
          <div>
            <p className="text-xs font-bold uppercase text-accent">Create Fan NFT</p>
            <h2 className="mt-2 font-display text-2xl font-semibold text-jacarta-700 dark:text-white">Publish Limited Fan NFT</h2>
          </div>
          <div className="grid gap-2 rounded-lg bg-jacarta-50 px-4 py-3 text-sm dark:bg-white/[.04] sm:grid-cols-2">
          <div>
            <p className="text-xs text-jacarta-400">Available FAN</p>
            <FanTokenAmount amount={user?.fan_token_balance ?? 0} showSymbol className="mt-1 font-semibold text-jacarta-700 dark:text-white" />
          </div>
          <div>
            <p className="text-xs text-jacarta-400">Publishing fee</p>
            <FanTokenAmount amount={publishFeeFanTokens} showSymbol className="mt-1 font-semibold text-accent" />
          </div>
        </div>
      </div>

      <div className="mt-6 grid gap-6 lg:grid-cols-[300px_1fr]">
        <div className="grid content-start gap-3">
        <label className="flex aspect-square cursor-pointer flex-col items-center justify-center overflow-hidden rounded-lg border border-dashed border-jacarta-200 bg-jacarta-50 text-center text-sm text-jacarta-400 dark:border-white/10 dark:bg-white/[.04]">
          <span className="mb-3 text-xs font-semibold text-jacarta-500 dark:text-jacarta-200">NFT Image</span>
          {draft.image_data_url ? (
            <Image src={draft.image_data_url} alt="NFT preview" width={300} height={300} className="h-full w-full object-cover" />
          ) : (
            <span>Upload image</span>
          )}
          <input
            type="file"
            accept="image/png,image/jpeg,image/webp"
            className="sr-only"
            onChange={async (event) => {
              const file = event.target.files?.[0];
              if (!file) return;
              await selectImageFile(file, "nft");
            }}
          />
        </label>
        <label className="group flex cursor-pointer items-center gap-3 rounded-lg border border-dashed border-accent/30 bg-accent/[.06] p-3 text-left transition-colors hover:border-accent/60 hover:bg-accent/10">
          <span className="relative block h-14 w-14 shrink-0 overflow-hidden rounded-md bg-white/[.06]">
            {referenceImageDataUrl ? <Image src={referenceImageDataUrl} alt="AI reference image" fill unoptimized sizes="56px" className="object-cover" /> : <span className="grid h-full place-items-center text-xl text-accent">＋</span>}
          </span>
          <span className="min-w-0">
            <span className="block text-sm font-semibold text-jacarta-700 dark:text-white">Upload AI reference image</span>
            <span className="mt-1 block text-xs leading-5 text-jacarta-400">Optional · PNG, JPEG, WebP, max 5 MB</span>
          </span>
          <input
            type="file"
            accept="image/png,image/jpeg,image/webp"
            className="sr-only"
            onChange={async (event) => {
              const file = event.target.files?.[0];
              if (!file) return;
              await selectImageFile(file, "reference");
            }}
          />
        </label>
        <textarea
          value={aiBrief}
          onChange={(event) => setAiBrief(event.target.value)}
          maxLength={1500}
          className="min-h-24 rounded-lg border-jacarta-100 text-sm dark:border-white/10 dark:bg-jacarta-900 dark:text-white"
          placeholder="Describe the fan story, stage moment, or visual imagery you'd like the AI to preserve…"
        />
        <button
          type="button"
          onClick={() => void generateAiDraft()}
          disabled={aiBusy || busy}
          className="rounded-lg border border-accent/30 bg-accent/10 px-4 py-3 text-sm font-semibold text-accent transition-colors hover:bg-accent hover:text-white disabled:opacity-50"
        >
          {aiBusy ? "Generating with AI…" : "Generate draft and image with AI"}
        </button>
        {aiNotice ? <p className="rounded-lg border border-accent/20 bg-accent/[.06] px-3 py-2 text-xs leading-5 text-accent dark:text-accent-lighter">{aiNotice}</p> : null}
        {aiGeneratedImage ? (
          <button
            type="button"
            onClick={() => setDraft((current) => ({ ...current, image_data_url: aiGeneratedImage }))}
            className={`overflow-hidden rounded-lg border p-2 text-left transition-all ${draft.image_data_url === aiGeneratedImage ? "border-emerald-400 bg-emerald-400/10" : "border-accent/30 bg-accent/[.05] hover:border-accent"}`}
          >
            <Image src={aiGeneratedImage} alt="AI-generated NFT image" width={300} height={300} unoptimized className="aspect-square w-full rounded-md object-cover" />
            <span className="mt-2 block text-center text-xs font-semibold text-accent dark:text-accent-lighter">
              {draft.image_data_url === aiGeneratedImage ? "✓ Selected as NFT image" : "Click to select as NFT image"}
            </span>
          </button>
        ) : null}
        <p className="text-xs leading-5 text-jacarta-400">Generated results only fill in the draft — they won't automatically set the price, supply, or publish on-chain.</p>
        </div>
        <div className="grid gap-4 sm:grid-cols-2">
          <label className="grid gap-2 text-sm font-semibold text-jacarta-700 dark:text-white">
            NFT Name
            <input className="rounded-lg border-jacarta-100 font-normal dark:border-white/10 dark:bg-jacarta-900 dark:text-white" placeholder="e.g. FEAR and DREAMS commemorative card" value={draft.name} onChange={(event) => setDraft({...draft, name: event.target.value})} />
          </label>
          <label className="grid gap-2 text-sm font-semibold text-jacarta-700 dark:text-white">
            Theme / Category
            <input className="rounded-lg border-jacarta-100 font-normal dark:border-white/10 dark:bg-jacarta-900 dark:text-white" placeholder="e.g. Music, Co-create, Story" value={draft.theme} onChange={(event) => setDraft({...draft, theme: event.target.value})} />
          </label>
          <label className="grid gap-2 text-sm font-semibold text-jacarta-700 dark:text-white">
            Price (FAN)
            <input type="number" min={1} className="rounded-lg border-jacarta-100 font-normal dark:border-white/10 dark:bg-jacarta-900 dark:text-white" value={draft.price_fan_tokens} onChange={(event) => setDraft({...draft, price_fan_tokens: Number(event.target.value)})} />
          </label>
          <label className="grid gap-2 text-sm font-semibold text-jacarta-700 dark:text-white">
            Supply
            <input type="number" min={1} max={1000} className="rounded-lg border-jacarta-100 font-normal dark:border-white/10 dark:bg-jacarta-900 dark:text-white" value={draft.max_supply} onChange={(event) => setDraft({...draft, max_supply: Number(event.target.value)})} />
          </label>
          <label className="grid gap-2 text-sm font-semibold text-jacarta-700 sm:col-span-2 dark:text-white">
            NFT Story Description
            <MarkdownEditor
              value={draft.description}
              onChange={(description) => setDraft((current) => ({ ...current, description }))}
              maxLength={1000}
              imageUrls={storyImageUrls}
              onImageUrlsChange={setStoryImageUrls}
              onImageError={setNotice}
            />
          </label>
          <label className="grid gap-2 text-sm font-semibold text-jacarta-700 sm:col-span-2 dark:text-white">
            Copyright Declaration
            <textarea className="min-h-20 rounded-lg border-jacarta-100 font-normal dark:border-white/10 dark:bg-jacarta-900 dark:text-white" value={draft.copyright_declaration} onChange={(event) => setDraft({...draft, copyright_declaration: event.target.value})} />
          </label>
        </div>
      </div>
      <div className="mt-6 flex flex-wrap items-center justify-between gap-4">
        {notice ? <p className="text-sm text-accent">{notice}</p> : <span />}
        <button type="button" disabled={busy} onClick={() => void publish()} className="min-w-32 rounded-lg bg-accent px-6 py-3 text-sm font-semibold text-white hover:bg-accent-dark disabled:opacity-50">
          {busy ? "Publishing..." : "Publish NFT"}
        </button>
      </div>
      </section>
    </div>
  );
}

type ItemTab = "details" | "chain" | "activity";

function VerifiedMark() {
  return (
    <span className="nft-flow-border inline-flex h-6 w-6 items-center justify-center rounded-full border-2 border-white bg-green dark:border-jacarta-600">
      <span className="text-xs font-bold text-white">✓</span>
    </span>
  );
}

function ItemImagePreview({ imageUrl, name, verified }: { imageUrl: string | null; name: string; verified: boolean }) {
  const [dimensions, setDimensions] = useState<ImageDimensions>({ width: 1600, height: 1600 });

  useEffect(() => {
    if (!imageUrl) return;
    let cancelled = false;
    const sourceImage = new window.Image();
    sourceImage.onload = () => {
      if (!cancelled && sourceImage.naturalWidth > 0 && sourceImage.naturalHeight > 0) {
        setDimensions({ width: sourceImage.naturalWidth, height: sourceImage.naturalHeight });
      }
    };
    sourceImage.src = imageUrl;
    return () => {
      cancelled = true;
    };
  }, [imageUrl]);

  if (!imageUrl) {
    return (
      <div className="flex min-h-[400px] h-full items-center justify-center overflow-hidden rounded-2.5xl bg-white text-sm text-jacarta-400 shadow-sm dark:bg-jacarta-700">
        Awaiting NFT image
      </div>
    );
  }

  return (
    <Gallery options={itemImageGalleryOptions} withCaption>
      <Item<HTMLButtonElement>
        original={imageUrl}
        thumbnail={imageUrl}
        width={dimensions.width}
        height={dimensions.height}
        alt={name}
        caption={name}
      >
        {({ ref, open }) => (
          <button
            ref={ref}
            type="button"
            onClick={open}
            onPointerMove={updateNftTilt}
            onPointerLeave={resetNftTilt}
            onPointerCancel={resetNftTilt}
            onMouseLeave={resetNftTilt}
            aria-label={`Zoom in on ${name}`}
            className={`nft-tilt-surface group relative h-full min-h-[400px] w-full overflow-hidden rounded-2.5xl bg-white shadow-sm focus-visible:outline focus-visible:outline-2 focus-visible:outline-accent dark:bg-jacarta-700 ${verified ? "nft-flow-border" : ""}`}
          >
            <Image
              fill
              unoptimized
              priority
              src={imageUrl}
              alt={name}
              sizes="(max-width: 767px) 100vw, 540px"
              className="object-contain transition-transform duration-300 group-hover:scale-[1.02]"
            />
          </button>
        )}
      </Item>
    </Gallery>
  );
}

function FanNftTabs({ item, activeTab, onTabChange }: { item: FanNftListing; activeTab: ItemTab; onTabChange: (tab: ItemTab) => void }) {
  const storyImages = uniqueImageUrls([...extractMarkdownImageUrls(item.description), ...(item.story_image_urls ?? [])]);
  const tabs: Array<{ id: ItemTab; label: string }> = [
    { id: "details", label: "Creation Details" },
    { id: "chain", label: "On-Chain Info" },
    { id: "activity", label: "Mint Records" },
  ];
  return (
    <section className="mt-14">
      <div className="flex flex-wrap gap-8 border-b border-jacarta-100 dark:border-jacarta-600">
        {tabs.map((tab) => (
          <button
            key={tab.id}
            type="button"
            onClick={() => onTabChange(tab.id)}
            className={`relative pb-4 text-base font-semibold transition-colors ${
              activeTab === tab.id ? "text-jacarta-700 dark:text-white" : "text-jacarta-400 hover:text-accent"
            }`}
          >
            {tab.label}
            {activeTab === tab.id ? <span className="absolute inset-x-0 -bottom-px h-0.5 bg-accent" /> : null}
          </button>
        ))}
      </div>

      {activeTab === "details" ? (
        <div className="grid gap-6 rounded-b-2lg border border-t-0 border-jacarta-100 bg-white p-6 dark:border-jacarta-600 dark:bg-jacarta-700 md:grid-cols-[1.2fr_.8fr]">
          <div>
            <h3 className="font-display text-xl font-semibold text-jacarta-700 dark:text-white">{item.name}</h3>
            <MarkdownContent content={item.description} className="mt-4" />
            <p className="mt-5 text-sm text-jacarta-400">Theme: {item.theme}</p>
          </div>
          <div className="grid content-start gap-3">
            <ImageGallery images={storyImages} alt={`${item.name} story images`} className="aspect-[4/3] rounded-lg bg-jacarta-100 dark:bg-white/[.04]" />
            {item.public_attributes.length ? item.public_attributes.map((attribute) => (
              <div key={`${attribute.trait_type}-${attribute.value}`} className="rounded-lg bg-jacarta-50 p-4 dark:bg-white/[.04]">
                <p className="text-xs text-jacarta-400">{attribute.trait_type}</p>
                <p className="mt-1 font-semibold text-jacarta-700 dark:text-white">{attribute.value}</p>
              </div>
            )) : (
              <div className="rounded-lg bg-jacarta-50 p-4 text-sm text-jacarta-400 dark:bg-white/[.04]">No public attributes yet</div>
            )}
          </div>
        </div>
      ) : null}

      {activeTab === "chain" ? (
        <div className="rounded-b-2lg border border-t-0 border-jacarta-100 bg-white p-6 dark:border-jacarta-600 dark:bg-jacarta-700">
          <dl className="grid gap-4 md:grid-cols-2">
            <div><dt className="text-sm text-jacarta-400">Contract Address:</dt><dd className="mt-1 break-all font-mono text-sm text-jacarta-700 dark:text-white">{item.contract_address || "Awaiting on-chain confirmation"}</dd></div>
            <div><dt className="text-sm text-jacarta-400">Token ID:</dt><dd className="mt-1 font-mono text-sm text-jacarta-700 dark:text-white">{item.token_id ?? "Awaiting on-chain confirmation"}</dd></div>
            <div><dt className="text-sm text-jacarta-400">Token Standard:</dt><dd className="mt-1 font-semibold text-jacarta-700 dark:text-white">ERC-1155</dd></div>
            <div><dt className="text-sm text-jacarta-400">Blockchain:</dt><dd className="mt-1 font-semibold text-jacarta-700 dark:text-white">{chainName(item.chain_id)}</dd></div>
            <div><dt className="text-sm text-jacarta-400">Metadata URI:</dt><dd className="mt-1 break-all font-mono text-sm text-jacarta-700 dark:text-white">{item.metadata_uri || "Awaiting Pinata metadata"}</dd></div>
            <div><dt className="text-sm text-jacarta-400">Status:</dt><dd className="mt-1 font-semibold text-jacarta-700 dark:text-white">{item.status}</dd></div>
          </dl>
          {item.explorer_url ? (
            <a href={item.explorer_url} target="_blank" rel="noreferrer" className="mt-6 inline-flex rounded-lg bg-accent px-5 py-3 text-sm font-semibold text-white hover:bg-accent-dark">
              View on MonadVision
            </a>
          ) : null}
        </div>
      ) : null}

      {activeTab === "activity" ? (
        <div className="overflow-hidden rounded-b-2lg border border-t-0 border-jacarta-100 bg-white dark:border-jacarta-600 dark:bg-jacarta-700">
          <div className="grid grid-cols-[1fr_1.2fr_1.2fr_1fr] gap-4 bg-jacarta-50 px-5 py-4 text-sm font-semibold text-jacarta-500 dark:bg-white/[.06] dark:text-jacarta-200">
            <span>Event</span><span>From</span><span>Transaction</span><span>Date</span>
          </div>
          {item.mint_records.length ? item.mint_records.map((record) => (
            <div key={record.id} className="grid grid-cols-[1fr_1.2fr_1.2fr_1fr] gap-4 border-t border-jacarta-100 px-5 py-4 text-sm dark:border-jacarta-600">
              <span className="font-semibold text-jacarta-700 dark:text-white">Mint x{record.amount}</span>
              <span className="min-w-0">
                <span className="block truncate text-accent">{record.buyer.display_name}</span>
                <span className="font-mono text-xs text-jacarta-400">{shortAddress(record.wallet_address)}</span>
              </span>
              <span className="font-mono text-xs text-jacarta-500 dark:text-jacarta-300">
                {record.transaction_hash ? <a className="hover:text-accent" href={`https://testnet.monadexplorer.com/tx/${record.transaction_hash}`} target="_blank" rel="noreferrer">{shortHash(record.transaction_hash)} ↗</a> : "Awaiting on-chain transaction"}
              </span>
              <span className="text-jacarta-400">{formatFullDate(record.minted_at || record.created_at)}</span>
            </div>
          )) : (
            <div className="px-5 py-10 text-center text-sm text-jacarta-400">No fan purchase mint records yet.</div>
          )}
        </div>
      ) : null}
    </section>
  );
}

type FanNftMarketProps = {
  mode: MarketMode;
  itemId?: string;
  variant?: MarketVariant;
  onClose?: () => void;
};

export default function FanNftMarket(props: FanNftMarketProps) {
  return <FanNftMarketContent {...props} />;
}

function FanNftMarketContent({ mode, itemId, variant = "page", onClose }: FanNftMarketProps) {
  const params = useParams<{ id?: string }>();
  const router = useRouter();
  const { user, refreshUser } = useAuth();
  const [items, setItems] = useState<FanNftListing[]>([]);
  const [item, setItem] = useState<FanNftListing | null>(null);
  const [loading, setLoading] = useState(true);
  const [busy, setBusy] = useState<string | null>(null);
  const [notice, setNotice] = useState<string | null>(null);
  const [activeTab, setActiveTab] = useState<ItemTab>("details");
  const [activeCategory, setActiveCategory] = useState<NftCategory>("recommended");
  const [selectedItemId, setSelectedItemId] = useState<string | null>(null);
  const [drawerClosing, setDrawerClosing] = useState(false);
  const [purchaseTooltip, setPurchaseTooltip] = useState<string | null>(null);
  const closeTimer = useRef<ReturnType<typeof setTimeout> | null>(null);
  const purchaseTooltipTimer = useRef<number | null>(null);
  const nextOffset = useRef(0);
  const loadingItems = useRef(false);
  const loadMoreSentinel = useRef<HTMLDivElement | null>(null);
  const [hasMoreItems, setHasMoreItems] = useState(true);
  const [loadingMoreItems, setLoadingMoreItems] = useState(false);
  const drawerScrollRef = useRef<HTMLElement | null>(null);

  const id = itemId || params?.id;
  useLayoutEffect(() => {
    if (mode !== "item" || variant !== "drawer" || !drawerScrollRef.current) return;
    drawerScrollRef.current.scrollTop = 0;
  }, [id, loading, mode, variant]);

  const loadItemPage = useCallback(async (reset = false) => {
    if (loadingItems.current) return;
    loadingItems.current = true;
    if (reset) setLoading(true);
    else setLoadingMoreItems(true);
    const offset = reset ? 0 : nextOffset.current;
    try {
      const response = await api.get<FanNftListing[]>(`/nft/creations?limit=${NFT_PAGE_SIZE}&offset=${offset}`);
      const page = mode === "collection" && id
        ? response.data.filter((entry) => entry.creator.id === id)
        : response.data;
      setItems((current) => {
        if (reset) return page;
        const knownIds = new Set(current.map((entry) => entry.id));
        return [...current, ...page.filter((entry) => !knownIds.has(entry.id))];
      });
      nextOffset.current = offset + response.data.length;
      setHasMoreItems(response.data.length === NFT_PAGE_SIZE);
      if (mode === "collection" && reset) setItem(page[0] || null);
    } catch (error) {
      setNotice(errorText(error));
    } finally {
      loadingItems.current = false;
      if (reset) setLoading(false);
      else setLoadingMoreItems(false);
    }
  }, [id, mode]);

  const load = useCallback(async () => {
    if (mode !== "item") {
      await loadItemPage(true);
      return;
    }
    setLoading(true);
    try {
      if (id) {
        const response = await api.get<FanNftListing>(`/nft/creations/${id}`);
        setItem(response.data);
      }
    } catch (error) {
      setNotice(errorText(error));
    } finally {
      setLoading(false);
    }
  }, [id, loadItemPage, mode]);

  useEffect(() => {
    void load();
  }, [load]);

  useEffect(() => {
    if (mode === "item") return;
    const handlePopState = () => {
      const match = window.location.pathname.match(/^\/item\/([^/]+)$/);
      if (match) {
        setSelectedItemId(match[1]);
        setDrawerClosing(false);
      } else {
        setSelectedItemId(null);
        setDrawerClosing(false);
      }
    };
    window.addEventListener("popstate", handlePopState);
    return () => window.removeEventListener("popstate", handlePopState);
  }, [mode]);

  useEffect(() => {
    if (!selectedItemId) return;
    const previousOverflow = document.body.style.overflow;
    document.body.style.overflow = "hidden";
    return () => { document.body.style.overflow = previousOverflow; };
  }, [selectedItemId]);

  useEffect(() => () => {
    if (closeTimer.current) clearTimeout(closeTimer.current);
    if (purchaseTooltipTimer.current) clearTimeout(purchaseTooltipTimer.current);
  }, []);

  const showPurchaseTooltip = useCallback((message: string) => {
    if (purchaseTooltipTimer.current) clearTimeout(purchaseTooltipTimer.current);
    setPurchaseTooltip(message);
    purchaseTooltipTimer.current = window.setTimeout(() => {
      setPurchaseTooltip(null);
      purchaseTooltipTimer.current = null;
    }, 6_000);
  }, []);

  const visibleItems = useMemo(() => {
    const next = mode === "item" && item ? [item] : items;
    return next.filter((entry) => itemMatchesCategory(entry, activeCategory));
  }, [activeCategory, item, items, mode]);

  useEffect(() => {
    const sentinel = loadMoreSentinel.current;
    if (mode === "item" || !sentinel || !hasMoreItems || loading) return;
    const observer = new IntersectionObserver(
      ([entry]) => {
        if (entry.isIntersecting) void loadItemPage();
      },
      { rootMargin: "600px 0px" },
    );
    observer.observe(sentinel);
    return () => observer.disconnect();
  }, [hasMoreItems, loadItemPage, loading, mode, visibleItems.length]);

  const buy = async () => {
    if (!item) return;
    if (!user) {
      router.push("/login");
      return;
    }
    setBusy("buy");
    setNotice(null);
    setPurchaseTooltip(null);
    if (purchaseTooltipTimer.current) clearTimeout(purchaseTooltipTimer.current);
    void NiceModal.show(GlobalProcessModal, {
      title: "Purchasing artwork",
      message: "The transaction has been submitted. Deducting FAN, connecting to the Monad verification node, and minting the artwork to your wallet.",
      eyebrow: "MONAD TRANSACTION",
      gifUrl: null,
      phase: "processing",
      progressKind: "mint",
      artifactName: item.name,
      imageUrl: item.image_url,
    });
    try {
      const response = await api.post<FanNftPurchaseResponse>(`/nft/creations/${item.id}/buy`);
      setItem(response.data.listing);
      setBusy(null);
      void refreshUser().catch(() => undefined);
      void NiceModal.show(GlobalProcessModal, {
        title: "NFT added to your wallet",
        message: "Monad has confirmed the transaction, your collection is updating, and the NFT card has been formed.",
        eyebrow: "MONAD TRANSACTION",
        gifUrl: null,
        phase: "complete",
        progressKind: "mint",
        artifactName: response.data.collectible.name,
        imageUrl: response.data.collectible.image_url || response.data.listing.image_url,
      });
      await waitForUi(1200);
      void hideGlobalProcessModal().catch(() => undefined);
      setNotice("Purchase successful — the NFT has been minted to your wallet.");
      void NiceModal.show(GlobalInfoModal, {
        title: `Acquired ${response.data.collectible.name}`,
        message: "Monad has confirmed the purchase and minting transaction — this NFT is now in your on-chain collection.",
        tone: "success",
        eyebrow: "NFT ACQUIRED",
        imageUrl: response.data.collectible.image_url || response.data.listing.image_url,
        imageAlt: response.data.collectible.name,
        celebrate: true,
        celebrationDurationMs: 4_000,
        actionLabel: "View on-chain NFT",
        actionUrl: response.data.collectible.explorer_url || response.data.listing.explorer_url,
        confirmLabel: "Got it",
      });
    } catch (error) {
      setBusy(null);
      await hideGlobalProcessModal().catch(() => undefined);
      showPurchaseTooltip(purchaseErrorText(error));
    } finally {
      setBusy(null);
    }
  };

  const toggleEngagement = async (action: "like" | "favorite") => {
    if (!item) return;
    if (!user) {
      router.push("/login");
      return;
    }
    setBusy(action);
    setNotice(null);
    try {
      const response = await api.post<FanNftEngagement>(`/nft/creations/${item.id}/${action}`);
      setItem((current) => current ? {
        ...current,
        liked: response.data.liked,
        favorited: response.data.favorited,
        like_count: response.data.like_count,
        favorite_count: response.data.favorite_count,
      } : current);
    } catch (error) {
      setNotice(errorText(error));
    } finally {
      setBusy(null);
    }
  };

  const toggleCardLike = async (target: FanNftListing) => {
    if (!user) {
      router.push("/login");
      return;
    }
    setBusy(`like:${target.id}`);
    setNotice(null);
    try {
      const response = await api.post<FanNftEngagement>(`/nft/creations/${target.id}/like`);
      const patch = {
        liked: response.data.liked,
        favorited: response.data.favorited,
        like_count: response.data.like_count,
        favorite_count: response.data.favorite_count,
      };
      setItems((current) => current.map((entry) => entry.id === target.id ? { ...entry, ...patch } : entry));
      setItem((current) => current?.id === target.id ? { ...current, ...patch } : current);
      await refreshUser();
    } catch (error) {
      setNotice(errorText(error));
    } finally {
      setBusy(null);
    }
  };

  const openItem = (target: FanNftListing) => {
    window.history.pushState({ nftDrawer: true, itemId: target.id }, "", `/item/${target.id}`);
    setDrawerClosing(false);
    setSelectedItemId(target.id);
  };

  const closeItem = useCallback(() => {
    if (!selectedItemId || drawerClosing) return;
    setDrawerClosing(true);
    closeTimer.current = setTimeout(() => {
      if (window.location.pathname.startsWith("/item/")) window.history.back();
      else {
        setSelectedItemId(null);
        setDrawerClosing(false);
      }
    }, 220);
  }, [drawerClosing, selectedItemId]);

  useEffect(() => {
    if (!selectedItemId) return;
    const handleKeyDown = (event: KeyboardEvent) => {
      if (event.key === "Escape") closeItem();
    };
    window.addEventListener("keydown", handleKeyDown);
    return () => window.removeEventListener("keydown", handleKeyDown);
  }, [closeItem, selectedItemId]);

  const backToGallery = () => {
    if (variant === "drawer") {
      onClose?.();
      return;
    }
    if (window.history.length > 1) {
      router.back();
      return;
    }
    router.push("/collections");
  };

  const Root = mode === "item" && variant === "drawer" ? "div" : "main";
  return (
    <Root ref={(node) => { drawerScrollRef.current = node; }} className={mode === "item" ? variant === "drawer" ? "community-letter-scroll min-h-0 flex-1 overflow-y-auto overscroll-contain bg-[#f7f7fb] dark:bg-jacarta-900" : "min-h-screen bg-[#f7f7fb] pb-24 pt-[88px] dark:bg-jacarta-900" : `${styles.galleryRoot} web3-page-shell min-h-screen pb-24 pt-28 md:pt-32`}>
      {mode !== "item" ? (
        <div className={styles.ambientLayer} aria-hidden="true">
          <div className={styles.grid} />
          <div className={styles.scanlines} />
          <div className={styles.nebula} />
          <div className={styles.nodeField}>
            <span className={styles.nodeA} />
            <span className={styles.nodeB} />
            <span className={styles.nodeC} />
            <span className={styles.nodeD} />
            <i className={styles.linkA} />
            <i className={styles.linkB} />
            <i className={styles.linkC} />
          </div>
        </div>
      ) : null}
      <div className={mode === "item" ? variant === "drawer" ? "mx-auto max-w-7xl px-5 pt-16 md:px-8 md:pt-14" : "mx-auto max-w-7xl px-5 pt-12" : `${styles.galleryContainer} container`}>
        {notice ? <div className="community-reveal mb-7 rounded-2xl border border-accent/20 bg-accent/10 px-5 py-4 text-sm font-semibold text-accent-lighter">{notice}</div> : null}

        {loading ? (
          <div className="flex min-h-[42vh] items-center justify-center">
            <span aria-label="Loading NFTs" className="h-8 w-8 animate-spin rounded-full border-2 border-accent/20 border-t-accent" />
          </div>
        ) : null}

        {mode === "item" && item && !loading ? (
          <div className="community-reveal">
          {variant === "page" ? <button
            type="button"
            onClick={backToGallery}
            className="mb-8 inline-flex items-center gap-2 rounded-full border border-jacarta-100 bg-white px-5 py-2.5 text-sm font-semibold text-jacarta-700 transition-colors hover:border-accent hover:text-accent dark:border-white/10 dark:bg-jacarta-700 dark:text-white"
          >
            <span aria-hidden="true">←</span>
            Back to Gallery
          </button> : null}
          <section className="md:flex md:flex-wrap md:items-stretch">
            <figure className="mb-8 flex md:w-2/5 md:flex-shrink-0 md:flex-grow-0 md:basis-auto lg:w-1/2">
              <ItemImagePreview imageUrl={item.image_url} name={item.name} verified={Boolean(item.contract_address && item.token_id !== null && ["MINTED", "CONFIRMED"].includes(item.status))} />
            </figure>
            <div className="md:w-3/5 md:basis-auto md:pl-8 lg:w-1/2 lg:pl-[3.75rem]">
              <div className="mb-3 flex items-center gap-4">
                <div className="flex min-w-0 items-center gap-2">
                  <UserIdentityLink author={item.creator} avatarClassName="hidden" nameClassName="text-sm font-bold text-accent" />
                  <VerifiedMark />
                </div>
                <div className="ml-auto flex shrink-0 gap-2">
                  <button
                    type="button"
                    onClick={() => void toggleEngagement("like")}
                    disabled={Boolean(busy)}
                    className={`flex items-center gap-2 rounded-xl border px-4 py-2 text-sm transition-colors ${
                      item.liked
                        ? "border-red/30 bg-red/10 text-red"
                        : "border-jacarta-100 bg-white text-jacarta-500 hover:text-red dark:border-jacarta-600 dark:bg-jacarta-700 dark:text-jacarta-200"
                    }`}
                    aria-label="Like NFT"
                  >
                    ♥ {item.like_count}
                  </button>
                  <button
                    type="button"
                    onClick={() => void toggleEngagement("favorite")}
                    disabled={Boolean(busy)}
                    className={`flex items-center gap-2 rounded-xl border px-4 py-2 text-sm transition-colors ${
                      item.favorited
                        ? "border-accent/40 bg-accent/10 text-accent"
                        : "border-jacarta-100 bg-white text-jacarta-500 hover:text-accent dark:border-jacarta-600 dark:bg-jacarta-700 dark:text-jacarta-200"
                    }`}
                    aria-label="Favorite NFT"
                  >
                    ★ {item.favorite_count}
                  </button>
                </div>
              </div>

              <h1 className="mb-4 font-display text-4xl font-semibold text-jacarta-700 dark:text-white">{item.name}</h1>

              <div className="mb-8 flex flex-wrap items-center gap-x-4 gap-y-2 whitespace-nowrap">
                <FanTokenAmount amount={item.price_fan_tokens} showSymbol className="text-sm font-medium tracking-tight text-green" />
                <span className="text-sm text-jacarta-400 dark:text-jacarta-300">Fixed price</span>
                <span className="text-sm text-jacarta-400 dark:text-jacarta-300">{item.remaining_supply}/{item.max_supply} available</span>
              </div>

              <p className="mb-10 leading-8 dark:text-jacarta-300">{item.description}</p>

              <div className="mb-8 flex flex-wrap">
                <div className="mr-8 mb-4 flex">
                  <figure className="mr-4 shrink-0">
                    <span className="relative block">
                      <UserIdentityLink author={item.creator} avatarClassName="h-12 w-12 rounded-2lg" showName={false} />
                      <span className="absolute -right-3 top-[60%]"><VerifiedMark /></span>
                    </span>
                  </figure>
                  <div className="flex flex-col justify-center">
                    <span className="block text-sm text-jacarta-400 dark:text-white">Creator</span>
                    <UserIdentityLink author={item.creator} avatarClassName="hidden" nameClassName="text-sm font-bold text-accent" />
                  </div>
                </div>
                <div className="mb-4 flex">
                  <figure className="mr-4 shrink-0">
                    <div className="flex h-12 w-12 items-center justify-center rounded-2lg bg-jacarta-100 text-xs text-jacarta-500 dark:bg-jacarta-600 dark:text-white">
                      1155
                    </div>
                  </figure>
                  <div className="flex flex-col justify-center">
                    <span className="block text-sm text-jacarta-400 dark:text-white">Owned by</span>
                    <span className="text-sm font-bold text-accent">{item.minted_supply} collectors</span>
                  </div>
                </div>
              </div>

              <div className="rounded-2lg border border-jacarta-100 bg-white p-8 dark:border-jacarta-600 dark:bg-jacarta-700">
                <div className="mb-8 sm:flex sm:flex-wrap">
                  <div className="sm:w-1/2 sm:pr-4 lg:pr-8">
                    <span className="text-sm text-jacarta-400 dark:text-jacarta-300">Current price</span>
                    <div className="mt-3">
                      <FanTokenAmount amount={item.price_fan_tokens} showSymbol className="font-display text-2xl font-semibold text-green" />
                      <span className="block text-sm text-jacarta-400 dark:text-jacarta-300">Publishing fees and purchases both use FAN Token</span>
                    </div>
                  </div>
                  <div className="mt-4 dark:border-jacarta-600 sm:mt-0 sm:w-1/2 sm:border-l sm:border-jacarta-100 sm:pl-4 lg:pl-8">
                    <span className="text-sm text-jacarta-400 dark:text-jacarta-300">Minting progress</span>
                    <div className="mt-4 h-2 rounded-full bg-jacarta-100 dark:bg-jacarta-600">
                      <div className="h-2 rounded-full bg-accent" style={{ width: `${Math.min(100, Math.round((item.minted_supply / item.max_supply) * 100))}%` }} />
                    </div>
                    <span className="mt-3 block text-sm text-jacarta-400 dark:text-jacarta-300">{item.minted_supply} minted · {item.remaining_supply} remaining</span>
                  </div>
                </div>
                <div className="relative">
                  {purchaseTooltip ? (
                    <div role="alert" className="absolute bottom-[calc(100%+12px)] left-1/2 z-20 flex w-[min(420px,calc(100vw-48px))] -translate-x-1/2 items-start gap-3 rounded-xl border border-red/30 bg-[#241020] px-4 py-3 text-left text-sm leading-6 text-red shadow-[0_18px_55px_rgba(0,0,0,.45)]">
                      <AlertTriangle className="mt-0.5 h-4 w-4 shrink-0" />
                      <span className="min-w-0 flex-1">{purchaseTooltip}</span>
                      <button type="button" onClick={() => setPurchaseTooltip(null)} aria-label="Dismiss purchase error" className="shrink-0 text-red/70 transition-colors hover:text-red"><X className="h-4 w-4" /></button>
                      <span className="absolute left-1/2 top-full h-3 w-3 -translate-x-1/2 -translate-y-1/2 rotate-45 border-b border-r border-red/30 bg-[#241020]" aria-hidden="true" />
                    </div>
                  ) : null}
                  <button type="button" disabled={Boolean(busy) || item.remaining_supply <= 0} onClick={() => void buy()} className="inline-block w-full rounded-full bg-accent px-8 py-3 text-center font-semibold text-white shadow-accent-volume transition-all hover:bg-accent-dark disabled:opacity-50">
                    {busy === "buy" ? "Purchasing..." : item.remaining_supply <= 0 ? "Sold out" : "Buy Artwork"}
                  </button>
                </div>
              </div>
            </div>
          </section>
          <FanNftTabs item={item} activeTab={activeTab} onTabChange={setActiveTab} />
          </div>
        ) : null}

        {mode !== "item" && !loading ? (
          <>
          <header className={styles.galleryHud}>
            <div className={styles.hudIcon} aria-hidden="true"><Boxes /></div>
            <div className={styles.hudCopy}>
              <p>FANORA // ON-CHAIN EXHIBITION HALL</p>
              <h1 className={styles.typewriter}>{mode === "collection" ? "Follow the chain to explore this creator's collection universe." : "Mint your passion into memory, and let every treasure have its own place on-chain."}</h1>
            </div>
            <div className={styles.hudStatus}>
              <span><i /> MONAD ONLINE</span>
              <span><Activity /> {visibleItems.length} ARTIFACTS</span>
              <span><RadioTower /> LIVE INDEX</span>
            </div>
          </header>

          <section className={styles.signalRail} aria-label="Gallery pipeline status">
            <div><span>01</span><strong>Discover Artworks</strong><small>DISCOVER</small></div>
            <i />
            <div><span>02</span><strong>Connect with Creators</strong><small>CONNECT</small></div>
            <i />
            <div><span>03</span><strong>Add to Collection</strong><small>COLLECT</small></div>
          </section>

          <div className={`${styles.galleryToolbar} community-reveal sticky top-20 z-10 mb-8 flex items-center gap-4 py-2 [animation-delay:100ms]`}>
            <nav className={`${styles.categoryNav} flex min-w-0 flex-1 items-center gap-6 overflow-x-auto`} aria-label="NFT categories">
              {nftCategories.map((category) => (
                <button
                  key={category.id}
                  type="button"
                  onClick={() => setActiveCategory(category.id)}
                  className={`shrink-0 border-b-2 px-0.5 py-3 text-sm font-semibold transition-colors ${
                    activeCategory === category.id
                      ? "border-accent text-white"
                      : "border-transparent text-white/45 hover:text-white"
                  }`}
                >
                  {category.label}
                </button>
              ))}
            </nav>
            <Link
              href="/collections/create"
              className={`${styles.createButton} web3-action-button shrink-0 rounded-full px-5 py-2.5 text-sm font-semibold text-white`}
            >
              <Sparkles aria-hidden="true" />
                Start Co-creating
              <span className={styles.photon} aria-hidden="true" />
              <span className={`${styles.photon} ${styles.photonSecond}`} aria-hidden="true" />
            </Link>
          </div>
          {visibleItems.length ? (
            <div className={styles.cabinetHeader}>
              <div><span>COLLECTION CABINET</span><strong>{nftCategories.find((category) => category.id === activeCategory)?.label}</strong></div>
              <p><i /> LIGHT SCAN ACTIVE</p>
            </div>
          ) : null}
          {visibleItems.length ? (
            <section className={`${styles.cardWall} grid gap-6 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4`}>
              {visibleItems.map((entry, index) => (
                <NftCard
                  key={entry.id}
                  item={entry}
                  index={index}
                  busy={busy === `like:${entry.id}`}
                  selected={selectedItemId === entry.id}
                  onLike={(target) => void toggleCardLike(target)}
                  onOpen={openItem}
                />
              ))}
            </section>
          ) : (
            <div className={`${styles.emptyCabinet} community-reveal py-20 text-center text-white/40`}><Boxes />No fan NFTs yet.</div>
          )}
          <div ref={loadMoreSentinel} aria-hidden="true" className="flex min-h-24 items-center justify-center">
            {loadingMoreItems ? (
              <span className="h-8 w-8 animate-spin rounded-full border-2 border-accent/20 border-t-accent" />
            ) : hasMoreItems ? (
              <span className="text-xs text-white/30">Keep scrolling</span>
            ) : items.length > 0 ? (
              <span className="text-xs text-white/30">You've browsed all NFTs</span>
            ) : null}
          </div>
          </>
        ) : null}
      </div>
      {mode !== "item" && selectedItemId ? (
        <div
          role="presentation"
          onMouseDown={(event) => { if (event.target === event.currentTarget) closeItem(); }}
          className={`community-drawer-backdrop fixed inset-0 z-[1000] flex items-end justify-center bg-[#050619]/75 px-0 pt-5 backdrop-blur-md md:px-8 md:pt-10 ${drawerClosing ? "is-closing" : ""}`}
        >
          <section
            role="dialog"
            aria-modal="true"
            aria-label="NFT details"
            className="community-letter-drawer relative flex min-h-[95dvh] max-h-[calc(100dvh-1.25rem)] w-full max-w-7xl flex-col overflow-hidden rounded-t-lg bg-[#f7f7fb] shadow-[0_45px_140px_rgba(0,0,0,.72),0_0_70px_rgba(131,88,255,.16)] dark:bg-jacarta-900 md:max-h-[calc(100dvh-2.5rem)]"
            onMouseDown={(event) => event.stopPropagation()}
          >
            <button
              type="button"
              onClick={closeItem}
              aria-label="Close NFT details"
              className="absolute right-4 top-4 z-20 flex h-10 w-10 items-center justify-center rounded-full border border-jacarta-100 bg-white/90 text-2xl leading-none text-jacarta-600 shadow-lg transition-colors hover:border-accent hover:text-accent dark:border-white/15 dark:bg-[#090b23]/85 dark:text-white/75 dark:hover:border-accent/50 dark:hover:text-white"
            >
              <span aria-hidden="true" className="-translate-y-px">×</span>
            </button>
            <FanNftMarket mode="item" itemId={selectedItemId} variant="drawer" onClose={closeItem} />
          </section>
        </div>
      ) : null}
    </Root>
  );
}
