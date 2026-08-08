"use client";

import axios from "axios";
import NiceModal from "@ebay/nice-modal-react";
import Image from "next/image";
import Link from "next/link";
import { useCallback, useEffect, useState } from "react";
import FanTokenAmount from "@/components/common/FanTokenAmount";
import MarkdownEditor from "@/components/community/MarkdownEditor";
import GlobalInfoModal from "@/components/modals/GlobalInfoModal";
import GlobalProcessModal, { hideGlobalProcessModal } from "@/components/modals/GlobalProcessModal";
import type { TransactionPhase } from "@/components/nft/ChainTransactionProgress";
import { useAuth } from "@/components/providers/AuthProvider";
import { api } from "@/lib/api/client";
import type { FanTask, OfficialCommunity } from "@/lib/api/types";

const taskKey = "fear-and-dreams";
const ticketImage = "/img/fanora/eason-concert.webp";
const activeRewardStatuses = new Set(["PENDING", "CREATING_TOKEN_TYPE", "MINTING"]);

function message(error: unknown) {
  if (axios.isAxiosError(error)) return error.response?.data?.detail || "The memorial ticket task action didn't complete.";
  return error instanceof Error ? error.message : "The memorial ticket task action didn't complete.";
}

function reviewModalCopy(task: FanTask) {
  const reasons = task.review_reasons.join("; ") || "The content needs further confirmation";
  if (task.review_decision === "manual_review") {
    return {
      title: "Manual Review Needed",
      message: `The AI Agent couldn't confirm whether this memory fully responds to the task.\n\n${reasons}\n\nYou can add more specific details about the show and resubmit.`,
    };
  }
  return {
    title: "Review Not Passed",
    message: `This attempt didn't complete the task.\n\n${reasons}\n\nTry adding details from the concert, specific songs, or emotional memories, then submit again.`,
  };
}

function TicketArtwork({
  imageUrl,
  phase,
}: {
  imageUrl: string;
  phase: "sealed" | "revealed";
}) {
  return (
    <div className={`reward-ticket-stage ${phase === "sealed" ? "is-sealed" : "is-revealed"} relative h-64 overflow-hidden`}>
      <Image
        src={imageUrl}
        alt="FEAR and DREAMS memorial ticket preview"
        fill
        priority
        sizes="(max-width: 1023px) 100vw, 430px"
        className="reward-ticket-image object-cover"
      />
      <span className="reward-ticket-pixels" aria-hidden="true" />
      <div className="absolute inset-0 bg-gradient-to-t from-[#151941] via-transparent to-black/20" />
      {phase === "sealed" ? (
        <span className="absolute inset-x-8 top-1/2 z-10 -translate-y-1/2 rounded-full border border-white/15 bg-black/45 py-2 text-center text-[10px] font-bold uppercase tracking-[.22em] text-white/75 backdrop-blur">
          Sealed until mint confirmed
        </span>
      ) : null}
      <span className="absolute right-5 top-5 z-10 rounded-full border border-white/20 bg-black/35 px-3 py-1 text-[10px] font-bold tracking-[.2em] backdrop-blur">MEMORIAL PASS</span>
    </div>
  );
}

export default function FearAndDreamsTicket() {
  const { user, refreshUser } = useAuth();
  const [task, setTask] = useState<FanTask | null>(null);
  const [community, setCommunity] = useState<OfficialCommunity | null>(null);
  const [memory, setMemory] = useState("");
  const [imageUrls, setImageUrls] = useState<string[]>([]);
  const [busy, setBusy] = useState<string | null>(null);
  const [notice, setNotice] = useState<string | null>(null);
  const [rewardPhase, setRewardPhase] = useState<Exclude<TransactionPhase, "idle"> | "idle">("idle");

  const load = useCallback(async () => {
    const [tasksResponse, communityResponse] = await Promise.all([
      api.get<FanTask[]>("/tasks"),
      api.get<OfficialCommunity>("/community"),
    ]);
    setTask(tasksResponse.data.find((item) => item.presentation.catalog_key === taskKey) || null);
    setCommunity(communityResponse.data);
  }, []);

  useEffect(() => { void load().catch((error) => setNotice(message(error))); }, [load, user]);

  useEffect(() => {
    const status = task?.nft_reward_status;
    if (status === "CONFIRMED") {
      setRewardPhase("complete");
    } else if (status && activeRewardStatuses.has(status)) {
      setRewardPhase("processing");
    } else if (busy !== "complete") {
      setRewardPhase("idle");
    }
  }, [busy, task?.nft_reward_status]);

  const joined = community?.joined || Boolean(user?.communities.some((item) => item.slug === "fanora-official"));
  const artUrl = task?.presentation.image_url || ticketImage;
  const ticketRevealed = task?.nft_reward_status === "CONFIRMED" || rewardPhase === "complete";
  const ticketSealed = rewardPhase === "processing" || Boolean(task?.participation_status === "rewarded" && !ticketRevealed);

  const claim = async () => {
    if (!task) return;
    setBusy("claim");
    try {
      const response = await api.post<FanTask>(`/tasks/${task.id}/claim`);
      setTask(response.data);
      setNotice("Memorial ticket task claimed. Write down a live memory to complete this stage. ");
    } catch (error) { setNotice(message(error)); } finally { setBusy(null); }
  };

  const join = async () => {
    setBusy("join");
    try {
      await api.post("/community/join");
      await Promise.all([load(), refreshUser()]);
      setNotice("Joined the on-chain community. You can now claim the memorial ticket task. ");
    } catch (error) { setNotice(message(error)); } finally { setBusy(null); }
  };

  const complete = async () => {
    if (!task || memory.trim().length < 2) {
      void NiceModal.show(GlobalInfoModal, {
        title: "Write a Bit More About the Show",
        message: "Write down a genuine feeling or moment from FEAR and DREAMS — a short note is fine too.",
        tone: "warning",
        eyebrow: "MEMORY REQUIRED",
        confirmLabel: "Keep Writing",
      });
      return;
    }
    setBusy("complete");
    setRewardPhase("processing");
    setNotice(null);
    void NiceModal.show(GlobalProcessModal, {
      title: "Review and Minting in Progress",
      message: "AI first checks whether the content genuinely completes the task; once approved, it writes to IPFS and submits Monad minting in sequence. The page is temporarily locked until confirmed.",
      eyebrow: "MONAD TRANSACTION",
      gifUrl: null,
      phase: "processing",
      progressKind: "quest-reward",
      artifactName: "FEAR and DREAMS Memorial Ticket",
      imageUrl: artUrl,
    });
    try {
      const response = await api.post<FanTask>(`/tasks/${task.id}/complete`, { interaction_note: memory.trim(), image_urls: imageUrls });
      setTask(response.data);
      await refreshUser();
      await hideGlobalProcessModal();
      if (response.data.participation_status === "rewarded") {
        setImageUrls([]);
        if (response.data.nft_reward_status === "CONFIRMED") {
          setRewardPhase("complete");
          void NiceModal.show(GlobalInfoModal, {
            title: "Obtained the FEAR and DREAMS Memorial Ticket",
            message: "AI review passed, 500 FAN has been awarded. The memorial ticket NFT has finished minting on Monad, and the artwork is revealed.",
            tone: "success",
            imageUrl: artUrl,
            imageAlt: "FEAR and DREAMS memorial ticket",
            celebrate: true,
            actionLabel: "View On-Chain NFT",
            actionUrl: response.data.nft_explorer_url,
          });
        } else if (response.data.nft_reward_status === "WAITING_CONFIGURATION") {
          setRewardPhase("idle");
          setNotice("AI review passed, 500 FAN has been awarded; memorial ticket minting has been recorded and is waiting for the deployment environment to finish Pinata and Monad configuration.");
        } else if (response.data.nft_reward_status === "RETRYABLE") {
          setRewardPhase("idle");
          void NiceModal.show(GlobalInfoModal, {
            title: "Memorial Ticket Minting Can Be Retried",
            message: "AI review passed, 500 FAN has been awarded; but NFT minting or upload temporarily failed, and the system has saved a retryable state.",
            tone: "warning",
          });
        } else {
          setRewardPhase("processing");
          setNotice("AI review passed, 500 FAN has been awarded, and the memorial ticket is entering the on-chain minting process.");
        }
      } else {
        setRewardPhase("idle");
        const copy = reviewModalCopy(response.data);
        void NiceModal.show(GlobalInfoModal, { ...copy, tone: "warning" });
      }
    } catch (error) {
      setRewardPhase("idle");
      await hideGlobalProcessModal();
      void NiceModal.show(GlobalInfoModal, {
        title: "Task Not Completed",
        message: message(error),
        tone: "error",
        eyebrow: "TASK ERROR",
        confirmLabel: "Back and Retry",
      });
    } finally {
      setBusy(null);
    }
  };

  return (
    <main className="web3-page-shell min-h-screen overflow-hidden pb-24 pt-28 text-white md:pt-32">
      <div className="container">
        <Link href="/community/tasks" className="community-reveal text-sm font-semibold text-accent-lighter transition-colors hover:text-white">← Back to Fan Task Center</Link>

        <section className="community-reveal relative mt-6 overflow-hidden rounded-[2.5rem] border border-accent/25 bg-[#0d102d] p-6 shadow-[0_35px_120px_rgba(5,6,25,.65)] md:p-10 lg:p-14">
          <div className="web3-orb -right-28 -top-28 h-96 w-96 bg-accent/30" />
          <div className="web3-orb -bottom-36 left-1/3 h-80 w-80 bg-[#45BFEF]/15 [animation-delay:-4s]" />
          <div className="relative grid items-center gap-10 lg:grid-cols-[minmax(0,1fr)_minmax(360px,.72fr)]">
            <div>
              <span className="inline-flex rounded-full border border-accent/30 bg-accent/10 px-4 py-2 text-xs font-bold uppercase tracking-[.24em] text-accent-lighter">Special mission · Ticket preview</span>
              <h1 className="mt-7 max-w-4xl font-display text-5xl font-semibold leading-[.95] md:text-7xl">FEAR<br /><span className="text-accent-light">and DREAMS</span></h1>
              <p className="mt-7 max-w-2xl text-base leading-8 text-white/60">Turn a live encounter into a lasting fan memory. Submissions are checked by the AI Agent for relevance and spam; once approved, FAN is awarded and a limited ERC-1155 memorial ticket is minted using concert artwork.</p>
              <div className="mt-8 flex flex-wrap gap-3 text-sm">
                <span className="rounded-full bg-white/5 px-4 py-2 text-white/65">Concert Memorial</span>
                <span className="rounded-full bg-white/5 px-4 py-2 text-white/65">Limited-Time Event</span>
                <span className="rounded-full bg-white/5 px-4 py-2 text-white/65">AI Content Review</span>
                <span className="rounded-full bg-white/5 px-4 py-2 text-white/65">ERC-1155 Memorial Ticket</span>
              </div>
            </div>

            <div className={`web3-interactive-card relative mx-auto w-full max-w-md overflow-hidden rounded-[2rem] border border-white/20 bg-[#151941] shadow-[0_30px_80px_rgba(0,0,0,.45)] ${ticketRevealed ? "nft-flow-border" : ""}`}>
              <TicketArtwork imageUrl={artUrl} phase={ticketSealed ? "sealed" : "revealed"} />
              <div className="relative p-7">
                <div className="absolute -top-3 left-0 h-6 w-6 -translate-x-1/2 rounded-full bg-[#0d102d]" />
                <div className="absolute -top-3 right-0 h-6 w-6 translate-x-1/2 rounded-full bg-[#0d102d]" />
                <div className="border-t border-dashed border-white/20 pt-6">
                  <div className="flex items-end justify-between gap-5">
                    <div><p className="text-[10px] uppercase tracking-[.24em] text-white/35">Fanora Archive</p><h2 className="mt-2 font-display text-2xl font-semibold">FEAR and DREAMS</h2></div>
                    <div className="text-right"><p className="text-[10px] uppercase tracking-[.2em] text-white/35">Reward</p>{task ? <FanTokenAmount amount={task.reward_fan_tokens} className="mt-2 font-display text-xl font-semibold text-accent-light" /> : <span className="mt-2 block text-accent-light">500 FAN</span>}</div>
                  </div>
                  <div className="mt-6 flex justify-between font-mono text-[10px] tracking-[.16em] text-white/35"><span>FANORA / 2026</span><span>NO. FAD-0001</span></div>
                  {ticketRevealed ? <p className="mt-4 text-xs font-semibold text-green">Mint confirmed · NFT revealed</p> : null}
                </div>
              </div>
            </div>
          </div>
        </section>

        {notice && <div className="community-reveal mt-6 rounded-2xl border border-accent/20 bg-accent/10 px-5 py-4 text-sm font-semibold text-accent-lighter">{notice}</div>}

        <section className="community-reveal mt-8 grid gap-6 lg:grid-cols-[1fr_360px] [animation-delay:120ms]">
          <div className="rounded-[2rem] border border-white/10 bg-[#111538] p-6 md:p-8">
            <p className="text-xs font-bold uppercase tracking-[.24em] text-accent-light">Your live memory</p>
            <h2 className="mt-4 font-display text-3xl font-semibold">Which live moment do you want to hold onto most?</h2>
            <p className="mt-4 text-sm leading-7 text-white/50">Write down a live memory in Markdown, and feel free to upload multiple images. The Agent checks whether the content responds to the concert theme, carries genuine substance, and shows no obvious spam.</p>
            <MarkdownEditor value={memory} onChange={setMemory} maxLength={300} imageUrls={imageUrls} onImageUrlsChange={setImageUrls} onImageError={setNotice} />
          </div>

          <aside className="rounded-[2rem] border border-white/10 bg-[#111538] p-6 md:p-8">
            <h2 className="font-display text-2xl font-semibold">Claim Process</h2>
            <ol className="mt-6 space-y-5 text-sm text-white/55">
              <li className="flex gap-3"><span className="flex h-7 w-7 shrink-0 items-center justify-center rounded-full bg-accent text-xs font-bold text-white">1</span><span>Join the Fanora on-chain community and claim the task</span></li>
              <li className="flex gap-3"><span className="flex h-7 w-7 shrink-0 items-center justify-center rounded-full bg-accent text-xs font-bold text-white">2</span><span>Write a genuine live memory related to the theme</span></li>
              <li className="flex gap-3"><span className="flex h-7 w-7 shrink-0 items-center justify-center rounded-full bg-accent text-xs font-bold text-white">3</span><span>Pass AI review to claim 500 FAN and the memorial ticket NFT</span></li>
            </ol>
            <div className="mt-7">
              {!user ? <Link href="/login" className="web3-action-button block rounded-full py-3.5 text-center font-semibold">Log In to Claim</Link>
                : !user.is_official_member ? <Link href="/membership/join" className="web3-action-button block rounded-full py-3.5 text-center font-semibold">Become an Official Member to Claim</Link>
                  : !joined ? <button onClick={() => void join()} disabled={busy === "join"} className="web3-action-button w-full rounded-full py-3.5 font-semibold">{busy === "join" ? "Joining…" : "Join On-Chain Community First"}</button>
                    : !task ? <div className="rounded-full bg-white/5 py-3.5 text-center text-sm text-white/35">Loading task…</div>
                      : !task.participation_status ? <button onClick={() => void claim()} disabled={busy === "claim" || !task.eligible} className="web3-action-button w-full rounded-full py-3.5 font-semibold disabled:opacity-45">{busy === "claim" ? "Claiming…" : "Claim Memorial Ticket Task"}</button>
                        : task.participation_status === "claimed" ? <button onClick={() => void complete()} disabled={busy === "complete" || memory.trim().length < 2} className="web3-action-button w-full rounded-full py-3.5 font-semibold disabled:opacity-45">{busy === "complete" ? "AI Reviewing…" : "Submit for Review and Claim Ticket"}</button>
                          : task.nft_reward_status === "CONFIRMED" && task.nft_explorer_url ? <a href={task.nft_explorer_url} target="_blank" rel="noreferrer" className="block rounded-full border border-green/20 bg-green/10 py-3.5 text-center text-sm font-semibold text-green">✓ View On-Chain Ticket ↗</a>
                            : <div className="rounded-full border border-green/20 bg-green/10 py-3.5 text-center text-sm font-semibold text-green">✓ Task Complete · NFT {task.nft_reward_status || "Processing"}</div>}
            </div>
            <div className="mt-5 rounded-xl border border-white/10 bg-white/[.035] p-4 text-xs leading-6 text-white/42">
              After submitting, review and minting progress appears in the center of the page and locks background actions; once confirmed, the artwork gradually clears and an "NFT obtained" prompt appears.
            </div>
            {task?.review_decision && <p className="mt-5 text-xs leading-5 text-white/45">Latest review: {task.review_decision} · {task.review_quality_score ?? 0}/100{task.review_reasons.length ? ` · ${task.review_reasons.join("; ")}` : ""}</p>}
            <p className="mt-3 text-xs leading-5 text-white/30">The Agent only outputs a structured review conclusion; FAN distribution and ERC-1155 minting are handled by the backend business service. When the on-chain environment isn't configured, a pending-mint state is preserved honestly, without faking any transaction.</p>
          </aside>
        </section>
      </div>
    </main>
  );
}
