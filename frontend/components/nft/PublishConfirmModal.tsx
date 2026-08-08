"use client";

import { useEffect, useRef } from "react";
import { Check, LoaderCircle, ShieldCheck, Sparkles, X } from "lucide-react";
import styles from "@/components/nft/NftStudioWorkbench.module.css";

type Props = {
  open: boolean;
  successRate: number;
  forgeCost: number;
  busy: boolean;
  onClose: () => void;
  onConfirm: () => void;
};

export default function PublishConfirmModal({ open, successRate, forgeCost, busy, onClose, onConfirm }: Props) {
  const confirmButtonRef = useRef<HTMLButtonElement | null>(null);

  useEffect(() => {
    if (!open) return;
    const previousOverflow = document.body.style.overflow;
    document.body.style.overflow = "hidden";
    confirmButtonRef.current?.focus();
    const onKeyDown = (event: KeyboardEvent) => {
      if (event.key === "Escape" && !busy) onClose();
    };
    window.addEventListener("keydown", onKeyDown);
    return () => {
      document.body.style.overflow = previousOverflow;
      window.removeEventListener("keydown", onKeyDown);
    };
  }, [busy, onClose, open]);

  if (!open) return null;

  return (
    <div
      className={styles.forgeModalBackdrop}
      role="presentation"
      onMouseDown={(event) => {
        if (event.currentTarget === event.target && !busy) onClose();
      }}
    >
      <section
        className={styles.publishConfirmModal}
        role="dialog"
        aria-modal="true"
        aria-labelledby="publish-confirm-title"
        aria-describedby="publish-confirm-description"
      >
        <button type="button" className={styles.resultClose} onClick={onClose} disabled={busy} aria-label="Close publish confirmation">
          <X />
        </button>

        <div className={styles.publishConfirmHeading}>
          <span><ShieldCheck /></span>
          <div>
            <small>FANORA MEMORY FORGE</small>
            <h2 id="publish-confirm-title">Confirm publishing this artwork?</h2>
          </div>
        </div>

        <p id="publish-confirm-description" className={styles.publishConfirmDescription}>
          Confirming will trigger the final publish determination. Please review the cost and outcome rules below.
        </p>

        <dl className={styles.publishConfirmStats}>
          <div><dt>Publish Success Rate</dt><dd>{successRate}%</dd></div>
          <div><dt>Cost of This Determination</dt><dd>{forgeCost} FAN</dd></div>
          <div><dt>Publish Fee After Success</dt><dd>100 FAN</dd></div>
        </dl>

        <div className={styles.publishConfirmNotice}>
          <Sparkles />
          <p><strong>Failure won&apos;t lose your artwork</strong><span>Your artwork will be kept, and you&apos;ll receive 1 Memory Fragment.</span></p>
        </div>

        <div className={styles.publishConfirmActions}>
          <button type="button" className={styles.publishConfirmCancel} onClick={onClose} disabled={busy}>Cancel</button>
          <button ref={confirmButtonRef} type="button" className={styles.publishConfirmSubmit} onClick={onConfirm} disabled={busy}>
            {busy ? <><LoaderCircle className="animate-spin" /> Confirming Publish</> : <><Check /> Confirm Publish</>}
          </button>
        </div>
      </section>
    </div>
  );
}
