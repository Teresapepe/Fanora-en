"use client";

import { useEffect } from "react";
import Image from "next/image";
import { useRouter } from "next/navigation";
import PrivyLoginButton from "@/components/auth/PrivyLoginButton";
import RainbowWalletLoginButton from "@/components/web3/RainbowWalletLoginButton";
import { useAuth } from "@/components/providers/AuthProvider";
import { isPrivyConfigured } from "@/components/providers/PrivyAuthProvider";
import styles from "./LoginExperience.module.css";

const steps = [
  ["01", "Quick login", "Sign in to Fanora with email, Google, or a wallet."],
  ["02", "Generate identity wallet", "Privy automatically connects or creates a signable wallet identity."],
  ["03", "Enter Fanora", "Complete one gas-free confirmation to start building your fan identity."],
];

export default function LoginExperience() {
  const router = useRouter();
  const { user, status, error, clearError } = useAuth();

  useEffect(() => {
    if (user && status === "authenticated") {
      router.replace("/collection");
    }
  }, [router, status, user]);

  return (
    <main className={`${styles.stage} flex min-h-screen items-center px-6 pb-16 pt-32`}>
      <Image
        fill
        priority
        src="/img/fanora/login/login-bg.jpg"
        alt=""
        aria-hidden="true"
        sizes="100vw"
        className={`${styles.backdrop} pointer-events-none object-cover object-center`}
      />
      <div className={styles.backdropVeil} aria-hidden="true" />
      <div className="mx-auto grid w-full max-w-6xl items-center gap-12 lg:grid-cols-[1.05fr_.95fr]">
        <section className={styles.card}>
          <span className={styles.protocolLabel}>
            One identity · one wallet
          </span>
          <h1 className={`${styles.heroTitle} mt-6 max-w-2xl font-display text-5xl font-semibold leading-[1.05] md:text-7xl`}>
            <span className={`${styles.typewriterLine} ${styles.typewriterBrand}`}>Fanora</span>
          </h1>
          <h1 className={`${styles.heroTitle} mt-6 max-w-2xl font-display text-5xl font-semibold leading-[1.05] md:text-7xl`}>
            <span className={`${styles.typewriterLine} ${styles.typewriterFandom}`}>Your fandom.</span>
            <br />
            <span className={`${styles.typewriterLine} ${styles.typewriterForever}`}>On-chain. Forever.</span>
          </h1>
          <p className={`${styles.heroCopy} mt-6 max-w-xl text-lg leading-8`}>
            Fanora integrates with Privy, letting new users sign in quickly with email, Google, or a wallet. Complete one gas-free identity confirmation to receive a verifiable fan identity.
          </p>
          <div className={`${styles.stepFlow} mt-10 grid gap-4 sm:grid-cols-3`}>
            {steps.map(([number, title, text]) => (
              <div
                key={number}
                className={`${styles.stepCard} p-5`}
              >
                <span className={`${styles.stepNumber} font-display text-sm`}>{number}</span>
                <h2 className="mt-3 font-display text-base font-semibold text-white">{title}</h2>
                <p className={`${styles.stepCopy} mt-2 text-sm leading-6`}>{text}</p>
              </div>
            ))}
          </div>
        </section>

        <section className={`${styles.card} ${styles.loginCard} relative mx-auto w-full max-w-md`}>
          <span className={`${styles.corner} ${styles.cornerTopLeft}`} aria-hidden="true" />
          <span className={`${styles.corner} ${styles.cornerTopRight}`} aria-hidden="true" />
          <span className={`${styles.corner} ${styles.cornerBottomLeft}`} aria-hidden="true" />
          <span className={`${styles.corner} ${styles.cornerBottomRight}`} aria-hidden="true" />
          <span className={styles.photon} aria-hidden="true"><i /></span>
          <span className={`${styles.photon} ${styles.photonSecondary}`} aria-hidden="true"><i /></span>
          <div className={styles.loginSystemBar}>
            <span><i aria-hidden="true" /> PRIVY AUTH NODE</span>
            <span>FANORA // READY</span>
          </div>
          <div className={styles.loginCardBody}>
          <div className="relative mx-auto mb-8 flex h-28 w-28 items-center justify-center">
            <div className={`${styles.orbit} absolute inset-0 rounded-full border border-dashed border-accent/45`} />
            <Image
              src="/img/avatars/login-icon.jpg"
              alt="Fanora fan identity"
              width={80}
              height={80}
              priority
              className={`${styles.pulse} h-20 w-20 rounded-lg object-cover shadow-accent-volume`}
            />
            <span className="absolute -right-1 top-2 h-4 w-4 rounded-full bg-green shadow-[0_0_18px_rgba(16,185,129,.8)]" />
          </div>
          <div className="text-center">
            <h2 className="font-display text-2xl font-semibold text-white">Welcome to Fanora!</h2>
            <p className={`${styles.loginCopy} mt-3 text-sm leading-6`}>Once confirmed, you can unlock check-ins, fan tasks, and member-exclusive perks.</p>
          </div>
          <div className="mt-8">
            {isPrivyConfigured ? (
              <PrivyLoginButton />
            ) : (
              <RainbowWalletLoginButton variant="full" />
            )}
          </div>
          {error && (
            <button
              type="button"
              onClick={clearError}
              className="mt-2 w-full rounded-xl border border-red/20 bg-red/5 px-4 py-3 text-left text-sm text-red transition-colors hover:bg-red/10"
            >
              {error}
            </button>
          )}
          <div className={`${styles.securityNotes} mt-6 flex items-center justify-center gap-5 text-xs`}>
            <span>✓ No private keys stored</span>
            <span>✓ Privy wallet identity</span>
            <span>✓ Log out anytime</span>
          </div>
          </div>
        </section>
      </div>
    </main>
  );
}
