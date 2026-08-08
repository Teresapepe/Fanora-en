"use client";

import axios from "axios";
import NiceModal from "@ebay/nice-modal-react";
import { Activity, RadioTower, ShieldCheck, Zap } from "lucide-react";
import Image from "next/image";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { useCallback, useEffect, useRef, useState } from "react";
import { useAuth } from "@/components/providers/AuthProvider";
import GlobalInfoModal from "@/components/modals/GlobalInfoModal";
import GlobalProcessModal, { hideGlobalProcessModal } from "@/components/modals/GlobalProcessModal";
import { api } from "@/lib/api/client";
import type { OfficialMembershipStatus } from "@/lib/api/types";
import { startRealisticConfetti } from "@/lib/ui/confetti";
import styles from "./OfficialMembershipCheckout.module.css";

type PaymentPhase = "idle" | "wallet" | "verifying" | "free" | "success";

const VERIFY_ATTEMPTS = 20;
const VERIFY_INTERVAL_MS = 3_000;
const FREE_SUCCESS_CELEBRATION_MS = 4_000;

function pendingPaymentKey(userId: string) {
  return `fanora.membership.pending.${userId}`;
}

function wait(milliseconds: number) {
  return new Promise((resolve) => window.setTimeout(resolve, milliseconds));
}

function isRetryableVerificationError(error: unknown) {
  if (!axios.isAxiosError(error)) return false;
  if (!error.response) return true;
  if ([404, 502, 503, 504].includes(error.response.status)) return true;
  if (error.response.status !== 409) return false;
  const detail = String(error.response.data?.detail || "").toLowerCase();
  return ["waiting for confirmation", "enough confirmations", "activated by another request"].some(
    (message) => detail.includes(message),
  );
}

function paymentErrorMessage(error: unknown) {
  if (axios.isAxiosError(error)) {
    return error.response?.data?.detail || "The membership transaction couldn't be verified right now. Please try again later.";
  }
  if (error instanceof Error) return error.message;
  return "The membership transaction didn't complete. Please try again.";
}

export default function OfficialMembershipCheckout() {
  const router = useRouter();
  const {
    user,
    status: authStatus,
    sendMembershipPayment,
    refreshUser,
  } = useAuth();
  const [membership, setMembership] = useState<OfficialMembershipStatus | null>(null);
  const [loading, setLoading] = useState(true);
  const [phase, setPhase] = useState<PaymentPhase>("idle");
  const [transactionHash, setTransactionHash] = useState<string | null>(null);
  const [error, setError] = useState<string | null>(null);
  const celebratedMembershipRef = useRef(false);

  const verifyTransaction = useCallback(
    async (hash: string) => {
      if (!user) return;
      setError(null);
      setPhase("verifying");
      for (let attempt = 0; attempt < VERIFY_ATTEMPTS; attempt += 1) {
        try {
          const response = await api.post<OfficialMembershipStatus>("/membership/verify", {
            transaction_hash: hash,
          });
          setMembership(response.data);
          window.localStorage.removeItem(pendingPaymentKey(user.id));
          await refreshUser();
          setPhase("success");
          return;
        } catch (verificationError) {
          if (!isRetryableVerificationError(verificationError)) {
            window.localStorage.removeItem(pendingPaymentKey(user.id));
            setTransactionHash(null);
            setPhase("idle");
            throw verificationError;
          }
          if (attempt < VERIFY_ATTEMPTS - 1) await wait(VERIFY_INTERVAL_MS);
        }
      }
      setPhase("idle");
      throw new Error("The transaction has been submitted, but Monad hasn't confirmed it yet. This page will keep the transaction record — click to continue confirming later, no need to pay again.");
    },
    [refreshUser, user],
  );

  const loadMembership = useCallback(async () => {
    setLoading(true);
    setError(null);
    try {
      const response = await api.get<OfficialMembershipStatus>("/membership/me");
      setMembership(response.data);
    } catch (requestError) {
      setError(paymentErrorMessage(requestError));
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    if (authStatus === "anonymous" || authStatus === "error") {
      router.replace("/login");
      return;
    }
    if (authStatus === "authenticated") void loadMembership();
  }, [authStatus, loadMembership, router]);

  useEffect(() => {
    if (!user || loading || !membership || membership.is_official_member || transactionHash) return;
    const pendingHash = window.localStorage.getItem(pendingPaymentKey(user.id));
    if (!pendingHash) return;
    setTransactionHash(pendingHash);
    void verifyTransaction(pendingHash).catch((verificationError) => {
      setError(paymentErrorMessage(verificationError));
    });
  }, [loading, membership, transactionHash, user, verifyTransaction]);

  useEffect(() => {
    const canCelebrate = phase === "idle" || phase === "success";
    if (loading || !canCelebrate || !membership?.is_official_member || celebratedMembershipRef.current) return;
    celebratedMembershipRef.current = true;
    let disposed = false;
    let stopConfetti: (() => void) | undefined;
    let redirectTimer: number | undefined;
    const shouldRedirect = phase === "success" && membership.fee_wei === "0";

    void startRealisticConfetti(FREE_SUCCESS_CELEBRATION_MS).then((cleanup) => {
      if (disposed) {
        cleanup();
        return;
      }
      stopConfetti = cleanup;
      if (shouldRedirect) {
        redirectTimer = window.setTimeout(() => {
          router.push("/collection?welcome=member-card");
        }, FREE_SUCCESS_CELEBRATION_MS);
      }
    });

    return () => {
      disposed = true;
      if (redirectTimer !== undefined) window.clearTimeout(redirectTimer);
      stopConfetti?.();
    };
  }, [loading, membership?.fee_wei, membership?.is_official_member, phase, router]);

  const pay = async () => {
    if (!membership?.payment_contract_address || !membership.payment_id || !user) return;
    setError(null);
    setPhase("wallet");
    try {
      const hash = await sendMembershipPayment({
        paymentContractAddress: membership.payment_contract_address,
        paymentId: membership.payment_id,
        feeWei: membership.fee_wei,
        chainId: membership.chain_id,
      });
      setTransactionHash(hash);
      window.localStorage.setItem(pendingPaymentKey(user.id), hash);
      await verifyTransaction(hash);
    } catch (paymentError) {
      setError(paymentErrorMessage(paymentError));
      setPhase("idle");
    }
  };

  const activateFree = async () => {
    if (!user) return;
    setError(null);
    setPhase("free");
    void NiceModal.show(GlobalProcessModal, {
      title: "Activating Official Membership",
      message: "Confirming free membership eligibility and waiting for Monad to finish confirming the membership relationship.",
      eyebrow: "MEMBERSHIP ACTIVATION",
      gifUrl: null,
      phase: "processing",
      progressKind: "identity",
      artifactName: `${user.level || "Fanora"} Membership`,
    });
    try {
      const response = await api.post<OfficialMembershipStatus>("/membership/activate-free");
      setMembership(response.data);
      window.localStorage.removeItem(pendingPaymentKey(user.id));
      window.sessionStorage.setItem("fanora.membership.card.onboarding", user.id);
      await hideGlobalProcessModal();
      setPhase("success");
      void refreshUser().catch(() => undefined);
    } catch (freeError) {
      await hideGlobalProcessModal();
      setError(paymentErrorMessage(freeError));
      setPhase("idle");
      void NiceModal.show(GlobalInfoModal, {
        title: "Free Membership Wasn't Completed",
        message: paymentErrorMessage(freeError),
        tone: "error",
        eyebrow: "MEMBERSHIP ERROR",
        confirmLabel: "Go Back and Retry",
      });
    }
  };

  if (!user || loading) {
    return (
      <main className="flex min-h-screen items-center justify-center bg-[#09051c] pt-24 text-white">
        <span className="mr-3 h-6 w-6 animate-spin rounded-full border-2 border-white/25 border-t-accent" />
        Loading official membership status…
      </main>
    );
  }

  const isActive = membership?.is_official_member || phase === "success";
  const isPaying = phase === "wallet" || phase === "verifying";
  const isFree = membership?.fee_wei === "0";
  const feeLabel = isFree ? "Free for a limited time" : membership?.fee_mon ? `${membership.fee_mon} MON` : "current membership fee";
  const resultFeeLabel = isActive
    ? isFree
      ? "Free activation complete"
      : `${feeLabel} confirmed`
    : feeLabel;
  const walletLabel = "RainbowKit direct wallet connection";

  return (
    <main className={`${styles.stage} relative isolate min-h-screen overflow-hidden pb-24 pt-32 text-white`}>
      <Image
        fill
        priority
        src="/img/fanora/membership-join-bg.jpg"
        alt=""
        aria-hidden="true"
        sizes="100vw"
        className={`${styles.backdrop} pointer-events-none -z-30 object-cover object-center`}
      />
      <div className={styles.backdropVeil} aria-hidden="true" />
      <div className={styles.cyberGrid} aria-hidden="true" />
      <div className={styles.scanlines} aria-hidden="true" />

      <div className="relative mx-auto max-w-3xl px-5 sm:px-6">
        <section className={styles.panel}>
          <span className={`${styles.corner} ${styles.cornerTopLeft}`} aria-hidden="true" />
          <span className={`${styles.corner} ${styles.cornerTopRight}`} aria-hidden="true" />
          <span className={`${styles.corner} ${styles.cornerBottomLeft}`} aria-hidden="true" />
          <span className={`${styles.corner} ${styles.cornerBottomRight}`} aria-hidden="true" />

          <div className={styles.systemBar}>
            <span className={styles.systemIdentity}>
              <i className={styles.statusDot} aria-hidden="true" />
              FANORA IDENTITY PROTOCOL
            </span>
            <span>MONAD // CHAIN 10143</span>
          </div>

          <div className={styles.heroBlock}>
            <p className={styles.eyebrow}>EASON FANS CLUB · MEMBERSHIP ACCESS</p>
            <h1 className={styles.title}>
              {isActive ? "Your Fanora Identity is officially activated" : "Your fandom. On-chain. Forever."}
            </h1>
            <p className={styles.subtitle}>
              {isActive
                ? "Your membership has been confirmed on-chain via Monad. Check-ins, fan tasks, and member-exclusive perks are now unlocked."
                : isFree
                  ? "Activate your on-chain identity and become part of Fanora."
                  : `Use ${walletLabel} to confirm the ${feeLabel} membership transaction. The transaction is signed directly by your wallet — Fanora never reads, stores, or uploads your wallet's private key.`}
            </p>
          </div>

          <div className={styles.contentBlock}>
            <div className={styles.metrics}>
              <div className={styles.metric}>
                <span className={styles.metricNode} aria-hidden="true">
                  <ShieldCheck className={styles.metricIcon} />
                </span>
                <div>
                  <p>{isActive ? "MEMBERSHIP STATUS" : "IDENTITY STATUS"}</p>
                  <strong>{isActive ? "Official Member · Activated" : "Pending Membership"}</strong>
                </div>
              </div>
              <div className={styles.metric}>
                <span className={styles.metricNode} aria-hidden="true">
                  <Activity className={styles.metricIcon} />
                </span>
                <div>
                  <p>{isActive ? "ACTIVATION RESULT" : "MEMBERSHIP FEE"}</p>
                  <strong>{resultFeeLabel}</strong>
                </div>
              </div>
              <div className={styles.metric}>
                <span className={styles.metricNode} aria-hidden="true">
                  <RadioTower className={styles.metricIcon} />
                </span>
                <div>
                  <p>NETWORK</p>
                  <strong>Monad Testnet</strong>
                </div>
              </div>
            </div>

            {!isFree && !membership?.payment_contract_address && !isActive ? (
              <div className={`${styles.notice} ${styles.noticeWarning}`}>
                The backend hasn&apos;t configured a membership payment contract yet. After deployment, set `MEMBERSHIP_PAYMENT_CONTRACT_ADDRESS` — the system won&apos;t treat a plain address transfer as proof of membership.
              </div>
            ) : null}

            {error ? <div className={`${styles.notice} ${styles.noticeError}`}>{error}</div> : null}

            {transactionHash ? (
              <a
                href={`https://testnet.monadexplorer.com/tx/${transactionHash}`}
                target="_blank"
                rel="noreferrer"
                className={styles.transactionLink}
              >
                TX HASH // {transactionHash}
              </a>
            ) : null}

            {isActive ? (
              <div className={styles.successBlock}>
                <div className={styles.successMark}>✓</div>
                <p>Your on-chain membership has been confirmed. Check-ins, fan tasks, and member-exclusive perks are all unlocked.</p>
                <Link href="/collection" className={styles.secondaryAction}>
                  <Zap className="h-4 w-4" aria-hidden="true" />
                  Get My Membership Identity Card
                </Link>
              </div>
            ) : (
              <div className={styles.actionBlock}>
                <button
                  type="button"
                  disabled={
                    isPaying ||
                    phase === "free" ||
                    (isFree && !membership?.payment_contract_address) ||
                    (!isFree && (!membership?.payment_contract_address || !membership.payment_id))
                  }
                  onClick={() => {
                    const action = isFree ? activateFree() : transactionHash ? verifyTransaction(transactionHash) : pay();
                    void action.catch((verificationError) => {
                      setError(paymentErrorMessage(verificationError));
                    });
                  }}
                  className={styles.primaryAction}
                >
                  {isPaying ? (
                    <span className="h-5 w-5 animate-spin rounded-full border-2 border-white/30 border-t-white" />
                  ) : phase !== "free" ? (
                    <Zap className="h-5 w-5" aria-hidden="true" />
                  ) : null}
                  {phase === "free"
                    ? "Activating free membership..."
                    : phase === "wallet"
                      ? `Confirm the ${feeLabel} transaction in your wallet`
                      : phase === "verifying"
                        ? "Waiting for Monad confirmation…"
                        : transactionHash
                          ? "Continue confirming submitted transaction"
                          : isFree
                            ? "Join Free for a Limited Time"
                            : `Confirm payment of ${feeLabel} with your wallet`}
                </button>
                {transactionHash && phase === "idle" ? <p className={styles.pendingNote}>This transaction has been saved — no need to pay again.</p> : null}
              </div>
            )}

            <div className={styles.capabilities}>
              {isActive ? (
                <>
                  <p><span>01</span>Monad has confirmed your official membership</p>
                  <p><span>02</span>Check-ins, fan tasks, and membership perks are now open</p>
                  <p><span>03</span>Membership records and on-chain transaction proof are auditable</p>
                </>
              ) : (
                <>
                  <p><span>01</span>{isFree ? "Free activation for a limited time, no gas fee required" : "Supports direct wallet connections like RainbowKit, MetaMask, and WalletConnect"}</p>
                  <p><span>02</span>{isFree ? "Membership identity is permanently on-chain and publicly verifiable" : "The contract precisely validates and escrows the current membership fee; admins can audit withdrawals"}</p>
                  <p><span>03</span>One identity, belonging to only one wallet</p>
                </>
              )}
            </div>
          </div>
        </section>
      </div>
    </main>
  );
}
