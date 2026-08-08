"use client";

import NiceModal from "@ebay/nice-modal-react";
import axios from "axios";
import { Box, Copy, Download, ExternalLink, Fingerprint, RefreshCw, ShieldCheck, Sparkles, UserRound } from "lucide-react";
import Image from "next/image";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { useCallback, useEffect, useRef, useState, type CSSProperties } from "react";
import type { Abi } from "viem";
import { useReadContract } from "wagmi";
import FanTokenAmount from "@/components/common/FanTokenAmount";
import GlobalInfoModal from "@/components/modals/GlobalInfoModal";
import GlobalProcessModal, { hideGlobalProcessModal } from "@/components/modals/GlobalProcessModal";
import type { TransactionPhase } from "@/components/nft/ChainTransactionProgress";
import { resetNftTilt, updateNftTilt } from "@/components/nft/nftMotion";
import UserAvatar from "@/components/profile/UserAvatar";
import { useAuth } from "@/components/providers/AuthProvider";
import { api } from "@/lib/api/client";
import type { CollectibleAvatarResponse, CollectibleNft, MembershipCardAction, MembershipIdentityNft, MembershipLevel, MyCollection } from "@/lib/api/types";
import membershipIdentityArtifact from "../../../shared/contracts/FanoraMembershipIdentity.json";
import CollectionProfilePanel from "./CollectionProfilePanel";
import styles from "./CollectionDashboard.module.css";
import { startRealisticConfetti } from "@/lib/ui/confetti";
type CollectionTab = "identity" | "collectibles" | "profile";

const statusLabels: Record<string, string> = {
  NOT_CONFIGURED: "Awaiting on-chain configuration",
  READY: "Ready to sync",
  PENDING: "Awaiting on-chain submission",
  SUBMITTED: "Submitted on-chain",
  CONFIRMING: "Confirming",
  CONFIRMED: "Confirmed",
  RETRYABLE: "Retryable",
  FAILED: "Sync failed",
  DRAFT: "Draft",
  UNDER_REVIEW: "Under review",
  APPROVED: "Approved",
  REJECTED: "Rejected",
  PINNING: "Writing to IPFS",
  MINTING: "Minting",
  MINTED: "Minted",
};

const tabs: Array<{ id: CollectionTab; label: string }> = [
  { id: "identity", label: "On-Chain Identity" },
  { id: "collectibles", label: "My Collection" },
  { id: "profile", label: "Profile" },
];

const MEMBER_CARD_CELEBRATION_MS = 4_000;

function errorText(error: unknown) {
  if (axios.isAxiosError(error)) return error.response?.data?.detail || "The request didn't complete. Please try again.";
  if (error instanceof Error) return error.message;
  return "The request didn't complete. Please try again.";
}

function formatChainDate(value: string | null | undefined) {
  if (!value) return "Awaiting on-chain confirmation";
  return new Intl.DateTimeFormat("zh-CN", {
    year: "numeric",
    month: "2-digit",
    day: "2-digit",
    hour: "2-digit",
    minute: "2-digit",
  }).format(new Date(value));
}

function shortAddress(address: string) {
  return `${address.slice(0, 8)}...${address.slice(-6)}`;
}

function membershipNftExplorerUrl(
  identity: MembershipIdentityNft | null | undefined,
  chainTokenId: bigint | null,
) {
  const visibleTokenId = chainTokenId && chainTokenId > 0n
    ? chainTokenId.toString()
    : identity?.token_id?.toString();
  return identity?.contract_address && visibleTokenId
    ? `https://testnet.monadvision.com/nft/${identity.contract_address}/${visibleTokenId}?tab=Overview`
    : null;
}

function Status({ value }: { value: string }) {
  const confirmed = ["CONFIRMED", "MINTED"].includes(value);
  const failed = ["FAILED", "REJECTED"].includes(value);
  const tone = confirmed ? "text-green" : failed ? "text-red" : "text-accent";
  const dot = confirmed ? "bg-green" : failed ? "bg-red" : "bg-accent";
  return (
    <span className={`inline-flex items-center gap-2 text-xs font-semibold ${tone} ${confirmed ? "nft-flow-border rounded-full px-2.5 py-1" : ""}`}>
      <span className={`h-2 w-2 rounded-full ${dot}`} />
      {statusLabels[value] || value}
    </span>
  );
}

function IdentityPanel({
  identity,
  syncStatus,
  level,
  walletAddress,
  chainTokenId,
  chainOwner,
  chainVerified,
  chainChecking,
  fanTokenBalance,
  fanTokenLifetimeEarned,
  busy,
  cardPhase,
  downloading,
  onSync,
  onCardAction,
  onDownload,
}: {
  identity: MembershipIdentityNft | null | undefined;
  syncStatus: string;
  level: string;
  walletAddress: string;
  chainTokenId: bigint | null;
  chainOwner: string | null;
  chainVerified: boolean;
  chainChecking: boolean;
  fanTokenBalance: number;
  fanTokenLifetimeEarned: number;
  busy: boolean;
  cardPhase: TransactionPhase;
  downloading: boolean;
  onSync: () => void;
  onCardAction: () => void;
  onDownload: () => void;
}) {
  const nftExplorerUrl = membershipNftExplorerUrl(identity, chainTokenId);

  return (
    <div className="grid gap-8 lg:grid-cols-[minmax(0,420px)_1fr] lg:items-start">
      <article
        onPointerMove={updateNftTilt}
        onPointerLeave={resetNftTilt}
        onPointerCancel={resetNftTilt}
        onMouseLeave={resetNftTilt}
        className={`nft-tilt-surface overflow-hidden rounded-lg border border-jacarta-100 bg-white shadow-sm dark:border-white/10 dark:bg-jacarta-700 ${chainVerified ? "nft-flow-border" : ""}`}
      >
        <button
          type="button"
          onClick={onCardAction}
          disabled={busy}
          className={`membership-card-stage relative block aspect-[421/734] w-full overflow-hidden bg-[#100b24] text-left disabled:cursor-not-allowed ${cardPhase === "processing" ? "is-sealed" : ""} ${cardPhase === "complete" ? "is-revealed" : ""}`}
          aria-label={identity?.is_member_card ? "Refresh member card image" : "Mint member card NFT"}
        >
          {identity?.is_member_card && identity?.image_url ? (
            <Image
              fill
              unoptimized
              src={identity.image_url}
              alt=""
              sizes="(max-width: 1023px) 100vw, 420px"
              className="membership-card-backdrop object-cover"
              aria-hidden="true"
            />
          ) : null}
          <Image
            key={`${identity?.token_id ?? "pending"}-${identity?.metadata_version ?? 0}-${identity?.image_url || "fallback"}`}
            fill
            unoptimized={Boolean(identity?.is_member_card && identity?.image_url)}
            src={identity?.is_member_card && identity?.image_url ? identity.image_url : "/img/membercard/membercard.jpg"}
            alt={`${level} Fanora on-chain membership identity`}
            sizes="(max-width: 1023px) 100vw, 420px"
            className={`membership-card-image ${identity?.is_member_card && identity?.image_url ? "object-contain" : "object-cover"}`}
          />
          <span className="membership-card-pixels" aria-hidden="true" />
          {!identity?.is_member_card || cardPhase === "processing" ? (
            <span className="absolute inset-0 z-10 flex flex-col items-center justify-center bg-[#081832]/35 px-8 text-center text-white backdrop-blur-[2px]">
              <span className="flex h-14 w-14 items-center justify-center rounded-full border border-white/30 bg-black/25 shadow-2xl">
                {cardPhase === "processing" ? <RefreshCw className="h-6 w-6 animate-spin" /> : <ShieldCheck className="h-7 w-7" />}
              </span>
              <strong className="mt-4 font-display text-lg font-semibold">
                {cardPhase === "processing" ? "Your member card is still being sealed" : "Mint your on-chain member card"}
              </strong>
              <span className="mt-2 text-xs leading-5 text-white/75">
                {cardPhase === "processing" ? "Waiting for the Monad verification node to confirm" : "No FAN required — the full card is revealed after confirmation"}
              </span>
            </span>
          ) : null}
          {identity?.card_needs_refresh && cardPhase === "idle" ? (
            <span className="absolute inset-x-4 bottom-4 z-10 rounded-md bg-[#081832]/85 px-4 py-3 text-center text-xs font-semibold text-white backdrop-blur-md">
              Your membership level has been updated — tap the card to refresh your member card
            </span>
          ) : null}
          <span className="absolute right-4 top-4 z-10 rounded-full bg-black/45 px-3 py-1 font-mono text-[10px] text-white/80 backdrop-blur-md">
            #{identity?.token_id ?? "--"}
          </span>
        </button>
        <div className="flex items-center justify-between gap-3 px-5 py-4">
          <Status value={identity?.status || syncStatus} />
          {nftExplorerUrl ? (
            <a
              href={nftExplorerUrl}
              target="_blank"
              rel="noreferrer"
              className="inline-flex items-center gap-1 text-xs font-semibold text-accent hover:text-accent-dark"
            >
              View NFT on MonadVision <ExternalLink className="h-3.5 w-3.5" />
            </a>
          ) : null}
        </div>
      </article>

      <div className="pt-1">
        <p className="text-xs font-bold uppercase text-accent">Soulbound Identity</p>
        <h2 className="mt-3 font-display text-3xl font-semibold text-jacarta-700 dark:text-white">
          Your fan identity, permanently recorded on-chain
        </h2>
        <p className="mt-4 max-w-2xl text-sm leading-7 text-jacarta-500 dark:text-jacarta-300">
          After paying membership dues, Fanora confirms your membership level based on lifetime FAN earned and mints a non-transferable membership identity.
          Publishing or purchasing NFTs spends available FAN and does not reduce your on-chain identity&apos;s lifetime level progress.
        </p>

        <dl className="mt-6 grid gap-3 sm:grid-cols-2">
          <div className="rounded-lg bg-jacarta-50 px-4 py-4 dark:bg-white/[.04]">
            <dt className="text-xs text-jacarta-400">Available FAN</dt>
            <dd>
              <FanTokenAmount amount={fanTokenBalance} showSymbol className="mt-2 font-display text-xl font-semibold text-accent" />
            </dd>
          </div>
          <div className="rounded-lg bg-jacarta-50 px-4 py-4 dark:bg-white/[.04]">
            <dt className="text-xs text-jacarta-400">Lifetime FAN</dt>
            <dd>
              <FanTokenAmount amount={fanTokenLifetimeEarned} showSymbol className="mt-2 font-display text-xl font-semibold text-jacarta-700 dark:text-white" />
            </dd>
          </div>
        </dl>

        <div
          className={`mt-6 flex items-start gap-3 rounded-lg border px-4 py-4 ${
            chainVerified
              ? "border-green/25 bg-green/10"
              : "border-accent/20 bg-accent/5"
          }`}
        >
          <span
            className={`mt-0.5 flex h-8 w-8 shrink-0 items-center justify-center rounded-full text-sm font-bold text-white ${
              chainVerified ? "bg-green" : "bg-accent"
            }`}
          >
            {chainVerified ? "✓" : "…"}
          </span>
          <div>
            <p className={`font-semibold ${chainVerified ? "text-green" : "text-accent"}`}>
              {chainVerified
                ? "Verified on Monad"
                : chainChecking
                  ? "Verifying identity from Monad"
                  : "Awaiting Monad on-chain confirmation"}
            </p>
            <p className="mt-1 text-xs leading-5 text-jacarta-500 dark:text-jacarta-300">
              {chainVerified
                ? `identityTokenOf(current wallet) = #${chainTokenId?.toString()}, ownerOf(#${chainTokenId?.toString()}) matches the current wallet.`
                : "This page reads directly from the identity contract, not just Fanora's database records."}
            </p>
          </div>
        </div>

        <dl className="mt-8 grid border-y border-jacarta-100 py-6 dark:border-white/10 sm:grid-cols-3">
          <div className="py-2 sm:border-r sm:border-jacarta-100 sm:px-5 sm:first:pl-0 dark:sm:border-white/10">
            <dt className="text-xs text-jacarta-400">Level ID</dt>
            <dd className="mt-2 font-display text-xl font-semibold text-jacarta-700 dark:text-white">
              {identity?.level_id ?? "--"}
            </dd>
          </div>
          <div className="py-2 sm:border-r sm:border-jacarta-100 sm:px-5 dark:sm:border-white/10">
            <dt className="text-xs text-jacarta-400">Metadata</dt>
            <dd className="mt-2 font-display text-xl font-semibold text-jacarta-700 dark:text-white">
              v{identity?.metadata_version ?? 1}
            </dd>
          </div>
          <div className="py-2 sm:px-5">
            <dt className="text-xs text-jacarta-400">Network</dt>
            <dd className="mt-2 font-display text-xl font-semibold text-jacarta-700 dark:text-white">
              Monad Testnet
            </dd>
          </div>
        </dl>

        <dl className="mt-6 grid gap-x-8 gap-y-5 text-sm sm:grid-cols-2">
          <div>
            <dt className="text-xs text-jacarta-400">Holder Wallet</dt>
            <dd className="mt-1 font-mono text-jacarta-700 dark:text-white" title={walletAddress}>
              {shortAddress(walletAddress)}
            </dd>
          </div>
          <div>
            <dt className="text-xs text-jacarta-400">On-Chain Owner</dt>
            <dd className="mt-1 font-mono text-jacarta-700 dark:text-white" title={chainOwner || ""}>
              {chainOwner ? shortAddress(chainOwner) : "Awaiting read"}
            </dd>
          </div>
          <div>
            <dt className="text-xs text-jacarta-400">Identity Token</dt>
            <dd className="mt-1 font-mono text-jacarta-700 dark:text-white">
              {chainTokenId && chainTokenId > 0n ? `#${chainTokenId.toString()}` : identity?.token_id ? `#${identity.token_id}` : "--"}
            </dd>
          </div>
          <div>
            <dt className="text-xs text-jacarta-400">Identity Contract</dt>
            <dd className="mt-1 font-mono text-jacarta-700 dark:text-white" title={identity?.contract_address || ""}>
              {identity?.contract_address ? shortAddress(identity.contract_address) : "Awaiting configuration"}
            </dd>
          </div>
          <div>
            <dt className="text-xs text-jacarta-400">Confirmed Block</dt>
            <dd className="mt-1 font-mono text-jacarta-700 dark:text-white">
              {identity?.mint_operation?.block_number?.toLocaleString("en-US") || "Awaiting confirmation"}
            </dd>
          </div>
          <div>
            <dt className="text-xs text-jacarta-400">Minted At</dt>
            <dd className="mt-1 text-jacarta-700 dark:text-white">{formatChainDate(identity?.minted_at)}</dd>
          </div>
        </dl>

        {identity?.mint_operation?.transaction_hash ? (
          <div className="mt-6 rounded-lg bg-jacarta-50 px-4 py-3 dark:bg-white/[.04]">
            <p className="text-xs text-jacarta-400">Mint Transaction</p>
            <a
              href={`https://testnet.monadexplorer.com/tx/${identity.mint_operation.transaction_hash}`}
              target="_blank"
              rel="noreferrer"
              className="mt-1 block truncate font-mono text-xs font-semibold text-accent hover:text-accent-dark"
              title={identity.mint_operation.transaction_hash}
            >
              {identity.mint_operation.transaction_hash}
            </a>
          </div>
        ) : null}

        <div className="mt-8 flex flex-wrap gap-3">
          <button
            type="button"
            onClick={onCardAction}
            disabled={busy}
            className="web3-action-button inline-flex min-w-48 items-center justify-center gap-2 rounded-lg px-6 py-3 text-sm font-semibold text-white disabled:cursor-not-allowed disabled:opacity-50"
          >
            {busy ? <RefreshCw className="h-4 w-4 animate-spin" /> : identity?.is_member_card ? <RefreshCw className="h-4 w-4" /> : <Sparkles className="h-4 w-4" />}
            {busy ? "Awaiting on-chain confirmation..." : identity?.is_member_card ? "Refresh Member Card" : "Mint Member Card"}
          </button>
          {identity?.download_url ? (
            <button
              type="button"
              onClick={onDownload}
              disabled={downloading || busy}
              className="inline-flex items-center justify-center gap-2 rounded-lg border border-jacarta-100 bg-white px-5 py-3 text-sm font-semibold text-jacarta-700 transition-colors hover:border-accent hover:text-accent disabled:opacity-50 dark:border-white/10 dark:bg-white/[.04] dark:text-white"
            >
              <Download className="h-4 w-4" />
              {downloading ? "Preparing..." : "Download Member Card"}
            </button>
          ) : null}
          <button
            type="button"
            onClick={onSync}
            disabled={busy}
            className="inline-flex min-w-40 items-center justify-center rounded-lg bg-accent px-6 py-3 text-sm font-semibold text-white shadow-accent-volume transition-colors hover:bg-accent-dark disabled:cursor-not-allowed disabled:opacity-50"
          >
            {busy ? "Syncing..." : identity?.status === "CONFIRMED" ? "Verify On-Chain Identity" : "Sync On-Chain Identity"}
          </button>
          {nftExplorerUrl ? (
            <a
              href={nftExplorerUrl}
              target="_blank"
              rel="noreferrer"
              className="inline-flex items-center justify-center rounded-lg border border-jacarta-100 bg-white px-5 py-3 text-sm font-semibold text-jacarta-700 transition-colors hover:border-accent hover:text-accent dark:border-white/10 dark:bg-white/[.04] dark:text-white"
            >
              View NFT on MonadVision ↗
            </a>
          ) : null}
          {identity?.metadata_gateway_url ? (
            <a
              href={identity.metadata_gateway_url}
              target="_blank"
              rel="noreferrer"
              className="inline-flex items-center justify-center rounded-lg border border-jacarta-100 bg-white px-5 py-3 text-sm font-semibold text-jacarta-700 transition-colors hover:border-accent hover:text-accent dark:border-white/10 dark:bg-white/[.04] dark:text-white"
            >
              IPFS Identity Archive ↗
            </a>
          ) : null}
        </div>
      </div>
    </div>
  );
}

function CollectibleCard({
  item,
  index = 0,
  isAvatar,
  avatarBusy,
  onSetAvatar,
}: {
  item: CollectibleNft;
  index?: number;
  isAvatar: boolean;
  avatarBusy: boolean;
  onSetAvatar: (item: CollectibleNft) => void;
}) {
  const detailHref = item.fan_nft_creation_id ? `/item/${item.fan_nft_creation_id}` : null;
  const image = (
    <div className="relative aspect-square overflow-hidden bg-jacarta-100 dark:bg-white/5">
      {item.image_url ? (
        <Image
          fill
          unoptimized
          src={item.image_url}
          alt={item.name}
          sizes="(max-width: 639px) 100vw, (max-width: 1023px) 50vw, 25vw"
          className="object-cover transition-transform duration-500 group-hover:scale-[1.03]"
        />
      ) : (
        <div className="flex h-full items-center justify-center text-sm text-jacarta-400">Awaiting NFT image</div>
      )}
    </div>
  );

  return (
    <article
      onPointerMove={updateNftTilt}
      onPointerLeave={resetNftTilt}
      onPointerCancel={resetNftTilt}
      onMouseLeave={resetNftTilt}
      className="nft-tilt-surface group community-reveal overflow-hidden rounded-lg border border-jacarta-100 bg-white dark:border-white/10 dark:bg-jacarta-700"
      style={{ animationDelay: `${Math.min(index, 12) * 55}ms` }}
    >
      {detailHref ? <Link href={detailHref} className="block">{image}</Link> : image}
      <div className="p-5">
        <div className="flex items-center justify-between gap-3">
          <Status value={item.status} />
          <span className="font-mono text-xs text-jacarta-400">#{item.token_id}</span>
        </div>
        {detailHref ? (
          <Link href={detailHref} className="mt-3 block">
            <h3 className="font-display text-lg font-semibold text-jacarta-700 transition-colors hover:text-accent dark:text-white">{item.name}</h3>
          </Link>
        ) : (
          <h3 className="mt-3 font-display text-lg font-semibold text-jacarta-700 dark:text-white">{item.name}</h3>
        )}
        <p className="mt-2 line-clamp-2 min-h-10 text-sm text-jacarta-500 dark:text-jacarta-300">
          {item.description}
        </p>
        <div className="mt-4 flex flex-wrap items-center justify-between gap-3">
          {item.explorer_url ? (
            <a href={item.explorer_url} target="_blank" rel="noreferrer" className="text-xs font-semibold text-accent">
              View On-Chain Asset ↗
            </a>
          ) : <span />}
          <button
            type="button"
            onClick={() => onSetAvatar(item)}
            disabled={!item.image_url || isAvatar || avatarBusy || item.status !== "CONFIRMED"}
            title={isAvatar ? "Current avatar" : item.image_url ? "Set this NFT as your avatar" : "NFT image unavailable"}
            className="inline-flex h-9 items-center justify-center gap-2 rounded-lg border border-jacarta-100 bg-white px-3 text-xs font-semibold text-jacarta-600 transition-colors hover:border-accent hover:text-accent disabled:cursor-not-allowed disabled:opacity-55 dark:border-white/10 dark:bg-white/[.04] dark:text-jacarta-200"
          >
            {avatarBusy ? <RefreshCw className="h-3.5 w-3.5 animate-spin" /> : <UserRound className="h-3.5 w-3.5" />}
            {avatarBusy ? "Setting..." : isAvatar ? "Current Avatar" : "Set as Avatar"}
          </button>
        </div>
      </div>
    </article>
  );
}

export default function CollectionDashboard() {
  const router = useRouter();
  const { user, status, refreshUser } = useAuth();
  const [collection, setCollection] = useState<MyCollection | null>(null);
  const [activeTab, setActiveTab] = useState<CollectionTab>("identity");
  const [loading, setLoading] = useState(true);
  const [busy, setBusy] = useState<string | null>(null);
  const [cardPhase, setCardPhase] = useState<TransactionPhase>("idle");
  const [downloadingCard, setDownloadingCard] = useState(false);
  const [avatarBusyTokenId, setAvatarBusyTokenId] = useState<string | null>(null);
  const [notice, setNotice] = useState<string | null>(null);
  const [levels, setLevels] = useState<MembershipLevel[]>([]);
  const [copied, setCopied] = useState(false);
  const initializedUserRef = useRef<string | null>(null);
  const autoCardSyncKeyRef = useRef<string | null>(null);
  const videoRef = useRef<HTMLVideoElement | null>(null);

  const load = useCallback(async (showLoading = true) => {
    if (showLoading) setLoading(true);
    void api.get<MembershipLevel[]>("/membership-levels")
      .then((response) => setLevels(response.data))
      .catch(() => setLevels([]));
    try {
      const response = await api.get<MyCollection>("/nft/me");
      setCollection(response.data);
      return response.data;
    } catch (error) {
      setNotice(errorText(error));
      return null;
    } finally {
      if (showLoading) setLoading(false);
    }
  }, []);

  const copyWallet = async () => {
    if (!user) return;
    await navigator.clipboard.writeText(user.primary_wallet.address);
    setCopied(true);
    window.setTimeout(() => setCopied(false), 1600);
  };

  const syncIdentity = useCallback(async (announce = true) => {
    setBusy("identity");
    if (announce) setNotice(null);
    if (announce) {
      void NiceModal.show(GlobalProcessModal, {
        title: "Minting On-Chain Identity",
        message: "Syncing membership level, verifying wallet owner, and awaiting Monad block confirmation. Other areas are temporarily unavailable until this completes.",
        eyebrow: "MONAD TRANSACTION",
        gifUrl: null,
        phase: "processing",
        progressKind: "identity",
        artifactName: `${user?.level || "Fanora"} Identity`,
      });
    }
    try {
      await api.post<MyCollection>("/nft/identity/sync");
      const collectionResponse = await api.get<MyCollection>("/nft/me");
      setCollection(collectionResponse.data);
      void refreshUser().catch(() => undefined);
      if (announce) {
        const confirmed = collectionResponse.data.identity?.status === "CONFIRMED";
        setNotice(confirmed ? "On-chain membership identity and badge data have been updated." : "The sync task has been recorded. You can try again later.");
        await hideGlobalProcessModal();
        if (confirmed) {
          const syncedIdentity = collectionResponse.data.identity;
          await NiceModal.show(GlobalInfoModal, {
            title: `Obtained ${user?.level || "Fanora"} On-Chain Identity`,
            message: "Membership level, wallet owner, and identity token have been confirmed on Monad.",
            tone: "success",
            eyebrow: "IDENTITY MINTED",
            imageUrl: syncedIdentity?.image_url,
            imageAlt: `${user?.level || "Fanora"} on-chain membership identity`,
            celebrate: true,
            actionLabel: "View On-Chain NFT",
            actionUrl: syncedIdentity?.explorer_url,
          });
        }
      }
    } catch (error) {
      if (announce) {
        await hideGlobalProcessModal();
        void NiceModal.show(GlobalInfoModal, {
          title: "On-Chain Identity Not Completed",
          message: errorText(error),
          tone: "error",
          eyebrow: "IDENTITY ERROR",
          confirmLabel: "Back and Retry",
        });
      } else {
        setNotice(errorText(error));
      }
    } finally {
      setBusy(null);
    }
  }, [refreshUser, user?.level]);

  const runMembershipCardAction = useCallback(async () => {
    const hasCard = Boolean(collection?.identity?.is_member_card);
    setBusy("member-card");
    setCardPhase("processing");
    setNotice(null);
    void NiceModal.show(GlobalProcessModal, {
      title: hasCard ? "Updating Member Card NFT" : "Minting Member Card NFT",
      message: "Compositing the member card artwork, writing to IPFS, and awaiting Monad confirmation of on-chain metadata.",
      eyebrow: "MONAD TRANSACTION",
      gifUrl: null,
      phase: "processing",
      progressKind: "member-card",
      artifactName: `${user?.level || "Fanora"} Member Card`,
      imageUrl: collection?.identity?.image_url,
    });
    try {
      const endpoint = hasCard ? "/nft/identity/card/refresh" : "/nft/identity/card";
      const response = await api.post<MembershipCardAction>(endpoint);
      setCollection(response.data.collection);
      setCardPhase("complete");
      await hideGlobalProcessModal();
      void refreshUser().catch(() => undefined);
      setNotice(
        response.data.changed
          ? "The member card has been updated to reflect your latest level and profile; the token ID stays the same."
          : "The member card is already up to date — no need to write on-chain again.",
      );
      const completedIdentity = response.data.collection.identity;
      window.sessionStorage.removeItem("fanora.membership.card.onboarding");
      if (window.location.search.includes("welcome=member-card")) {
        window.history.replaceState(null, "", "/collection");
      }
      const FREE_SUCCESS_CELEBRATION_MS = 4_000;
      startRealisticConfetti(FREE_SUCCESS_CELEBRATION_MS);
      
      await NiceModal.show(GlobalInfoModal, {
        title: response.data.changed ? `Obtained ${user?.level || "Fanora"} Member Card NFT` : "Member Card NFT Is Already Up to Date",
        message: response.data.changed
          ? "The card artwork, QR code, and metadata have been updated and confirmed on Monad."
          : "Your current on-chain member card already matches your latest level and profile — no need to mint again.",
        tone: "success",
        eyebrow: response.data.changed ? "MEMBER CARD MINTED" : "MEMBER CARD VERIFIED",
        imageUrl: completedIdentity?.image_url,
        imageAlt: `${user?.level || "Fanora"} member card NFT`,
        celebrate: response.data.changed,
        celebrationDurationMs: MEMBER_CARD_CELEBRATION_MS,
        actionLabel: "View On-Chain NFT",
        actionUrl: completedIdentity?.explorer_url,
      });
      setCardPhase("idle");
    } catch (error) {
      setCardPhase("idle");
      await hideGlobalProcessModal();
      void NiceModal.show(GlobalInfoModal, {
        title: "Member Card NFT Not Completed",
        message: errorText(error),
        tone: "error",
        eyebrow: "MEMBER CARD ERROR",
        confirmLabel: "Back and Retry",
      });
    } finally {
      setBusy(null);
    }
  }, [collection?.identity?.image_url, collection?.identity?.is_member_card, refreshUser, user?.level]);

  const downloadMembershipCard = useCallback(async () => {
    const downloadUrl = collection?.identity?.download_url;
    if (!downloadUrl) return;
    setDownloadingCard(true);
    try {
      const response = await fetch(downloadUrl);
      if (!response.ok) throw new Error("download failed");
      const blob = await response.blob();
      const objectUrl = URL.createObjectURL(blob);
      const anchor = document.createElement("a");
      anchor.href = objectUrl;
      anchor.download = `fanora-member-card-${collection.identity?.token_id || "identity"}.png`;
      document.body.appendChild(anchor);
      anchor.click();
      anchor.remove();
      URL.revokeObjectURL(objectUrl);
    } catch {
      window.open(downloadUrl, "_blank", "noopener,noreferrer");
    } finally {
      setDownloadingCard(false);
    }
  }, [collection?.identity?.download_url, collection?.identity?.token_id]);

  const setCollectibleAvatar = useCallback(async (item: CollectibleNft) => {
    if (!item.image_url || avatarBusyTokenId) return;
    setAvatarBusyTokenId(item.token_type_id);
    setNotice(null);
    try {
      await api.post<CollectibleAvatarResponse>(`/nft/collectibles/${item.token_type_id}/avatar`);
      await refreshUser();
      setNotice(`Set "${item.name}" as your avatar.`);
    } catch (error) {
      setNotice(errorText(error));
    } finally {
      setAvatarBusyTokenId(null);
    }
  }, [avatarBusyTokenId, refreshUser]);

  useEffect(() => {
    const requestedTab = new URLSearchParams(window.location.search).get("tab");
    if (requestedTab === "identity" || requestedTab === "collectibles" || requestedTab === "profile") {
      setActiveTab(requestedTab);
    }
  }, []);

  useEffect(() => {
    if (status === "anonymous" || status === "error") {
      router.replace("/login");
      return;
    }
    if (status !== "authenticated" || !user) return;
    const requestedTab = new URLSearchParams(window.location.search).get("tab");
    if (!user.is_official_member && requestedTab !== "profile") {
      router.replace("/membership/join");
      return;
    }
    if (initializedUserRef.current === user.id) return;
    initializedUserRef.current = user.id;
    void load();
  }, [load, router, status, syncIdentity, user]);

  const identity = collection?.identity;
  useEffect(() => {
    const onboardingUserId = window.sessionStorage.getItem("fanora.membership.card.onboarding");
    const onboarding = Boolean(user && onboardingUserId === user.id);
    if (status !== "authenticated" || (!user?.is_official_member && !onboarding) || !collection || busy) return;
    if (identity?.is_member_card && !identity.card_needs_refresh) return;
    const syncKey = [
      user.id,
      user.level,
      user.display_name || "",
      user.username || "",
      identity?.token_id || "new",
    ].join(":");
    if (autoCardSyncKeyRef.current === syncKey) return;
    autoCardSyncKeyRef.current = syncKey;
    void runMembershipCardAction();
  }, [busy, collection, identity, runMembershipCardAction, status, user]);
  const identityContractAddress = identity?.contract_address as `0x${string}` | undefined;
  const walletAddress = user?.primary_wallet.address as `0x${string}` | undefined;
  const identityChainId = identity?.chain_id as 10143 | 143 | undefined;
  const {
    data: rawChainTokenId,
    isLoading: chainTokenLoading,
  } = useReadContract({
    address: identityContractAddress,
    abi: membershipIdentityArtifact.abi as Abi,
    functionName: "identityTokenOf",
    args: walletAddress ? [walletAddress] : undefined,
    chainId: identityChainId,
    query: {
      enabled: Boolean(identityContractAddress && walletAddress && identityChainId),
      refetchInterval: 15_000,
    },
  });
  const chainTokenId = typeof rawChainTokenId === "bigint" ? rawChainTokenId : null;
  const {
    data: rawChainOwner,
    isLoading: chainOwnerLoading,
  } = useReadContract({
    address: identityContractAddress,
    abi: membershipIdentityArtifact.abi as Abi,
    functionName: "ownerOf",
    args: chainTokenId && chainTokenId > 0n ? [chainTokenId] : undefined,
    chainId: identityChainId,
    query: {
      enabled: Boolean(identityContractAddress && identityChainId && chainTokenId && chainTokenId > 0n),
      refetchInterval: 15_000,
    },
  });
  const chainOwner = typeof rawChainOwner === "string" ? rawChainOwner : null;
  const chainVerified = Boolean(
    walletAddress &&
      chainTokenId &&
      chainTokenId > 0n &&
      chainOwner?.toLowerCase() === walletAddress.toLowerCase() &&
      (!identity?.token_id || chainTokenId === BigInt(identity.token_id)),
  );
  const chainChecking = chainTokenLoading || Boolean(chainTokenId && chainTokenId > 0n && chainOwnerLoading);
  const identityExplorerUrl = membershipNftExplorerUrl(identity, chainTokenId);
  const refreshCollectionAfterProfileSave = useCallback(async () => {
    await load(false);
  }, [load]);
  const backgroundLayers = (
    <>
      <video ref={videoRef} className={styles.videoBackground} autoPlay muted loop playsInline preload="auto" aria-hidden="true" onCanPlay={() => void videoRef.current?.play()} onEnded={() => { if (videoRef.current) { videoRef.current.currentTime = 0; void videoRef.current.play(); } }}><source src="https://fanora-1251127085.cos.ap-guangzhou.myqcloud.com/bg.mp4" type="video/mp4" /></video>
      <div className={styles.videoOverlay} aria-hidden="true" />
      <div className={styles.videoGrid} aria-hidden="true" />
      <div className={styles.videoScanlines} aria-hidden="true" />
    </>
  );

  if (!user || loading) {
    return (
      <main className={`${styles.page} ${styles.loadingScreen} flex min-h-screen items-center justify-center pt-24 text-white`}>
        {backgroundLayers}
        <span className="mr-3 h-5 w-5 animate-spin rounded-full border-2 border-white/20 border-t-[#d8b4fe]" />
        Loading on-chain collection...
      </main>
    );
  }

  const tokenLevels = levels
    .filter((level) => !level.is_management && level.min_token_balance !== null)
    .sort((left, right) => left.rank - right.rank);
  const currentLevel = tokenLevels.find((level) => level.name === user.level)
    || [...tokenLevels].reverse().find((level) => (level.min_token_balance || 0) <= user.fan_token_lifetime_earned)
    || tokenLevels[0];
  const nextLevel = currentLevel
    ? tokenLevels.find((level) => level.rank > currentLevel.rank)
    : tokenLevels.find((level) => (level.min_token_balance || 0) > user.fan_token_lifetime_earned);
  const currentFloor = currentLevel?.min_token_balance || 0;
  const nextTarget = nextLevel?.min_token_balance ?? currentLevel?.max_token_balance ?? user.fan_token_lifetime_earned;
  const neededFan = nextLevel ? Math.max(0, (nextLevel.min_token_balance || 0) - user.fan_token_lifetime_earned) : 0;
  const levelProgress = nextLevel
    ? Math.max(4, Math.min(100, ((user.fan_token_lifetime_earned - currentFloor) / Math.max(1, nextTarget - currentFloor)) * 100))
    : 100;
  const levelProgressLabel = nextLevel
    ? `${neededFan.toLocaleString("en-US")} FAN to reach ${nextLevel.name}`
    : "You've reached the highest FanToken level";

  return (
    <main className={`${styles.page} min-h-screen pb-24 pt-[88px]`}>
      {backgroundLayers}

      <section className={`${styles.hero} community-reveal`}>
        <header className={styles.hudHeader}>
          <span className={styles.hudIcon}><Fingerprint /></span>
          <div>
            <p>CYBER IDENTITY // FANORA PROTOCOL</p>
            <h1> Fanora Identity Awakening</h1>
          </div>
          <div className={styles.hudStatus}>
            <span><i /> MONAD NODE ONLINE</span>
            <strong>#{identity?.token_id ?? "PENDING"}</strong>
          </div>
        </header>

        <div className={styles.identityGrid}>
          <aside className={styles.chainRail} aria-label="Identity block generation status">
            <p>IDENTITY BLOCK STREAM</p>
            {["WALLET SIGNATURE", "FANORA SOUL", "MONAD VERIFY", "NFT PASSPORT"].map((label, index) => (
              <div key={label} className={styles.chainStep}>
                <span><Box /></span>
                <div><small>BLOCK 0{index + 1}</small><strong>{label}</strong></div>
                {index < 3 ? <i><b /><b /><b /></i> : null}
              </div>
            ))}
          </aside>

          <article className={styles.passport}>
            <span className={styles.passportScan} aria-hidden="true" />
            <header>
              <span>ON-CHAIN PASSPORT</span>
              <strong>FANORA / {identity?.chain_id || 10143}</strong>
            </header>
            <div className={styles.passportBody}>
              <div className={styles.avatarSystem}>
                <div className={styles.dnaHelix} aria-hidden="true">
                  {Array.from({ length: 12 }, (_, index) => <i key={index} style={{ animationDelay: `${index * -0.22}s` }} />)}
                </div>
                <div className={styles.avatarOrbit}>
                  <UserAvatar
                    avatarUrl={user.avatar_url}
                    seed={user.id}
                    displayName={user.display_name}
                    className={styles.identityAvatar}
                  />
                  <i className={styles.avatarPhoton} />
                </div>
              </div>
              <div className={styles.identityCopy}>
                <small>DIGITAL SOUL HOLDER</small>
                <h2>{user.display_name || user.username || "Fanora Member"}</h2>
                <button type="button" onClick={() => void copyWallet()} className={styles.walletLine} title="Copy wallet address">
                  <span>{shortAddress(user.primary_wallet.address)}</span>
                  {copied ? <ShieldCheck /> : <Copy />}
                </button>
                <p>{user.bio || "Every act of participation leaves an irreplaceable Proof of Fandom on Monad."}</p>
                <div className={styles.identityStats}>
                  <span><small>CURRENT LEVEL</small><strong>{user.level}</strong></span>
                  <span><small>AVAILABLE</small><FanTokenAmount amount={user.fan_token_balance} showSymbol /></span>
                  <span><small>LIFETIME</small><FanTokenAmount amount={user.fan_token_lifetime_earned} showSymbol /></span>
                </div>
              </div>
            </div>
            <footer>
              <div className={styles.progressRing} style={{ "--identity-progress": `${levelProgress * 3.6}deg` } as CSSProperties}>
                <span>{Math.round(levelProgress)}%</span>
              </div>
              <div className={styles.progressCopy}>
                <small>IDENTITY GROWTH</small>
                <strong>{levelProgressLabel}</strong>
                <i><b style={{ width: `${levelProgress}%` }} /></i>
              </div>
              {chainVerified && identityExplorerUrl ? (
                <a
                  href={identityExplorerUrl}
                  target="_blank"
                  rel="noreferrer"
                  className={styles.verifiedState}
                  title="View identity NFT on MonadVision"
                >
                  <i />Identity verified on Monad<ExternalLink />
                </a>
              ) : (
                <span className={styles.verifiedState}><i />{chainChecking ? "Verifying on-chain identity" : "Awaiting on-chain confirmation"}</span>
              )}
            </footer>
          </article>

          <aside className={styles.badgeProjection}>
            <p>NFT BADGE HOLOGRAM</p>
            <div className={styles.hologramStage}>
              <span className={styles.holoRings} />
              <Image
                width={180}
                height={180}
                unoptimized
                src={nextLevel?.badge_image_url || currentLevel?.badge_image_url || "/img/fanora/badge-core.svg"}
                alt={`${nextLevel?.name || user.level} NFT Badge`}
              />
              <i className={styles.projectorBeam} />
            </div>
            <small>NEXT IDENTITY</small>
            <h3>{nextLevel?.name || "MAX LEVEL"}</h3>
            <strong>{nextLevel ? `${neededFan.toLocaleString("en-US")} FAN TO ACTIVATE` : "FULLY ACTIVATED"}</strong>
          </aside>
        </div>
      </section>

      <div className={`${styles.legacyBanner} community-reveal relative h-[220px] overflow-hidden sm:h-[300px]`}>
        <Image
          fill
          priority
          src="/img/fanora/eason-concert.webp"
          alt="Fanora concert membership collection cover"
          sizes="100vw"
          className="object-cover object-center"
        />
        <div className="absolute inset-0 bg-gradient-to-t from-[#140d2d]/65 via-transparent to-black/10" />
      </div>

      <section className={`${styles.legacyProfile} community-reveal relative pb-10 pt-24 [animation-delay:80ms] sm:pt-28`}>
        <div className="absolute left-1/2 top-0 z-10 -translate-x-1/2 -translate-y-1/2">
          <div className="relative">
            <UserAvatar
              avatarUrl={user.avatar_url}
              seed={user.id}
              displayName={user.display_name}
              className="h-32 w-32 rounded-lg border-[5px] border-white shadow-xl dark:border-jacarta-700 sm:h-36 sm:w-36"
            />
            {user.is_official_member ? (
              <span title="Fanora Official Member" className="absolute -bottom-1 -right-2 flex h-8 w-8 items-center justify-center rounded-full border-[3px] border-white bg-green text-sm font-bold text-white dark:border-jacarta-700">
                ✓
              </span>
            ) : null}
          </div>
        </div>

        <div className="mx-auto max-w-4xl px-5 text-center">
          <h1 className="font-display text-3xl font-semibold text-jacarta-700 dark:text-white sm:text-4xl">
            {user.display_name || user.username || "Fanora Member"}
          </h1>
          <button
            type="button"
            onClick={() => void copyWallet()}
            title="Copy wallet address"
            className="mt-4 inline-flex items-center gap-2 rounded-full border border-jacarta-100 bg-jacarta-50 px-4 py-2 font-mono text-xs text-jacarta-600 transition-colors hover:border-accent hover:text-accent dark:border-white/10 dark:bg-white/5 dark:text-jacarta-200"
          >
            <span>{shortAddress(user.primary_wallet.address)}</span>
            <span aria-hidden="true">{copied ? "✓" : "⧉"}</span>
          </button>
          <p className="mx-auto mt-5 max-w-xl text-base leading-7 text-jacarta-500 dark:text-jacarta-300">
            {user.bio || "Leave your own Proof of Fandom with every act of participation."}
          </p>
          {/* <p className="mt-2 text-sm text-jacarta-400">{formatDate(user.official_member_since)} joined Fanora</p> */}

          <div className="mx-auto mt-7 grid max-w-3xl grid-cols-2 divide-x divide-y divide-jacarta-100 border-y border-jacarta-100 py-5 dark:divide-white/10 dark:border-white/10 sm:grid-cols-4 sm:divide-y-0">
            <div>
              <p className="text-xs text-jacarta-400">Membership Level</p>
              <p className="mt-2 font-display font-semibold text-jacarta-700 dark:text-white">{user.level}</p>
            </div>
            <div>
              <p className="text-xs text-jacarta-400">Available FAN</p>
              <FanTokenAmount amount={user.fan_token_balance} showSymbol className="mt-2 justify-center font-display font-semibold text-accent" />
            </div>
            <div>
              <p className="text-xs text-jacarta-400">Lifetime FAN</p>
              <FanTokenAmount amount={user.fan_token_lifetime_earned} showSymbol className="mt-2 justify-center font-display font-semibold text-jacarta-700 dark:text-white" />
            </div>
            <div>
              <p className="text-xs text-jacarta-400">On-Chain Collection</p>
              <p className="mt-2 font-display font-semibold text-jacarta-700 dark:text-white">{collection?.collectibles.length || 0}</p>
            </div>
          </div>
        </div>
      </section>

      <div className={`${styles.tabBar} community-reveal [animation-delay:140ms]`}>
        <nav className="mx-auto flex max-w-6xl gap-8 overflow-x-auto px-5" aria-label="Collection categories">
          {tabs.map((tab) => (
            <button
              key={tab.id}
              type="button"
              onClick={() => {
                setActiveTab(tab.id);
                window.history.replaceState(null, "", `/collection?tab=${tab.id}`);
              }}
              className={`${styles.tabButton} ${activeTab === tab.id ? styles.tabActive : ""} relative shrink-0 py-5 text-sm font-semibold transition-colors`}
            >
              {tab.label}
              {activeTab === tab.id ? <span className={styles.tabBeam} /> : null}
            </button>
          ))}
        </nav>
      </div>

      <div key={activeTab} className={`${styles.content} community-reveal mx-auto max-w-6xl px-5 pt-10 [animation-delay:180ms]`}>
        {notice ? (
          <div className={styles.notice}>
            {notice}
          </div>
        ) : null}

        {!user.is_official_member ? (
          <section className="py-14 text-center">
            <h2 className="font-display text-2xl font-semibold text-jacarta-700 dark:text-white">Membership Identity Not Yet Activated</h2>
            <p className="mx-auto mt-3 max-w-lg text-sm leading-7 text-jacarta-500 dark:text-jacarta-300">
              After paying the current membership dues, the system will update your membership level and mint FanoraMembershipIdentity to your login wallet.
            </p>
            <Link href="/membership/join" className="mt-6 inline-flex rounded-lg bg-accent px-6 py-3 text-sm font-semibold text-white">
              Join Now
            </Link>
          </section>
        ) : null}

        {user.is_official_member && activeTab === "identity" ? (
          <IdentityPanel
            identity={identity}
            syncStatus={collection?.identity_sync_status || "NOT_CONFIGURED"}
            level={user.level}
            walletAddress={user.primary_wallet.address}
            chainTokenId={chainTokenId}
            chainOwner={chainOwner}
            chainVerified={chainVerified}
            chainChecking={chainChecking}
            fanTokenBalance={user.fan_token_balance}
            fanTokenLifetimeEarned={user.fan_token_lifetime_earned}
            busy={Boolean(busy)}
            cardPhase={cardPhase}
            downloading={downloadingCard}
            onSync={() => void (identity?.is_member_card ? runMembershipCardAction() : syncIdentity())}
            onCardAction={() => void runMembershipCardAction()}
            onDownload={() => void downloadMembershipCard()}
          />
        ) : null}

        {user.is_official_member && activeTab === "collectibles" ? (
          <section>
            <div className="flex flex-wrap items-end justify-between gap-4">
              <div>
                <p className="text-xs font-bold uppercase text-accent">Collected on Monad</p>
                <h2 className="mt-2 font-display text-2xl font-semibold text-jacarta-700 dark:text-white">My On-Chain Collection</h2>
              </div>
              <div className="flex items-center gap-3">
                <span className="text-sm text-jacarta-400">{collection?.collectibles.length || 0} items</span>
                <Link href="/collections/create" className="rounded-lg bg-accent px-4 py-2 text-sm font-semibold text-white hover:bg-accent-dark">
                  Publish NFT
                </Link>
              </div>
            </div>
            {collection?.collectibles.length ? (
              <div className="mt-7 grid gap-6 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4">
                {collection.collectibles.map((item, index) => (
                  <CollectibleCard
                    key={item.token_type_id}
                    item={item}
                    index={index}
                    isAvatar={Boolean(item.image_url && user.avatar_url === item.image_url)}
                    avatarBusy={avatarBusyTokenId === item.token_type_id}
                    onSetAvatar={(target) => void setCollectibleAvatar(target)}
                  />
                ))}
              </div>
            ) : (
              <div className="mt-7 border-y border-jacarta-100 py-16 text-center dark:border-white/10">
                <p className="font-display text-lg font-semibold text-jacarta-700 dark:text-white">Your collection is waiting for your story</p>
                <p className="mt-2 text-sm text-jacarta-400">Assets will appear here after you complete limited-time events or pass commemorative badge review.</p>
              </div>
            )}
          </section>
        ) : null}

        {activeTab === "profile" ? (
          <CollectionProfilePanel onSaved={refreshCollectionAfterProfileSave} />
        ) : null}

      </div>
    </main>
  );
}
