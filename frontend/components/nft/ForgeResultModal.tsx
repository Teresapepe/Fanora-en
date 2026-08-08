"use client";

import { AlertTriangle, RotateCcw, X } from "lucide-react";
import type { NftForgeSession } from "@/lib/api/types";
import styles from "@/components/nft/NftStudioWorkbench.module.css";

type Props = {
  forge: NftForgeSession | null;
  open: boolean;
  onClose: () => void;
};

export default function ForgeResultModal({ forge, open, onClose }: Props) {
  if (!open || !forge || !["FAILED", "ERROR"].includes(forge.status)) return null;
  return (
    <div className={styles.forgeModalBackdrop} role="presentation" onMouseDown={(event) => { if (event.currentTarget === event.target) onClose(); }}>
      <section className={`${styles.forgeResultModal} ${styles[`result${forge.status}`]}`} role="dialog" aria-modal="true" aria-label="Forge Result">
        <button type="button" className={styles.resultClose} onClick={onClose} aria-label="Close"><X /></button>
        <div className={styles.resultIcon}>{forge.status === "FAILED" ? <RotateCcw /> : <AlertTriangle />}</div>
        <small>FANORA MEMORY FORGE // {forge.rules_version}</small>
        <h2>{forge.status === "FAILED" ? "Publish Failed" : "Publish Processing Error"}</h2>
        <p>{forge.status === "FAILED" ? `Your artwork and story have been kept, Memory Fragment +1. You now have ${forge.fragment_balance} in total — you can adjust the publish parameters and try again.` : `This attempt was not counted as a publish failure, and the fee has been refunded automatically.${forge.latest_attempt?.error_message ? ` ${forge.latest_attempt.error_message}` : ""}`}</p>
        <button type="button" className={styles.resultPrimary} onClick={onClose}>Back to Artwork</button>
      </section>
    </div>
  );
}
