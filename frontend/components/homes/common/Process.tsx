import { BadgeCheck, Coins, RadioTower, Sparkles, Users, WalletCards } from "lucide-react";
import { fanJourney } from "@/data/fanora";
import styles from "./Process.module.css";

const journeyIcons = [WalletCards, Users, Coins, BadgeCheck];

export default function Process() {
  return (
    <section id="fan-journey" className={styles.networkSection}>
      <div className={styles.universe} aria-hidden="true">
        <div className={styles.stars} />
        <div className={styles.nebulaOne} />
        <div className={styles.nebulaTwo} />
      </div>
      <div className={`${styles.networkContainer} container`}>
        <header className={styles.networkHeader}>
          <span><RadioTower /> BLOCKCHAIN NETWORK</span>
          <h2>From joining the community to owning your on-chain fan identity</h2>
          <p>Every genuine interaction is recorded along the Monad chain as a verifiable identity asset.</p>
        </header>

        <div className={styles.chainMap}>
          {fanJourney.map((step, index) => {
            const Icon = journeyIcons[index] ?? Sparkles;
            return (
              <div className={styles.chainSegment} key={step.id}>
                <article className={styles.chainNode}>
                  <span className={styles.nodeIndex}>NODE 0{step.id}</span>
                  <div className={styles.nodeOrbit}>
                    <span className={styles.orbitPhoton} />
                    <div className={styles.nodeCore}><Icon /></div>
                  </div>
                  <h3>{step.title.replace(/^\d+\.\s*/, "")}</h3>
                  <p>{step.description}</p>
                  <small><i /> VERIFIED PATH</small>
                </article>
                {index < fanJourney.length - 1 ? (
                  <div className={styles.chainLink} aria-hidden="true">
                    <span className={styles.dataPulse} />
                    <i className={styles.blockOne} />
                    <i className={styles.blockTwo} />
                    <i className={styles.blockThree} />
                  </div>
                ) : null}
              </div>
            );
          })}
        </div>

        <div className={styles.networkFooter}>
          <span><i /> WALLET SELF-CUSTODY</span>
          <p>You always manage your on-chain account with your own wallet. Signing in to authenticate doesn&apos;t consume gas and never authorizes Fanora to transfer assets; Fanora never reads or stores your private keys or seed phrase.</p>
          <span><i /> MONAD TESTNET</span>
        </div>
      </div>
    </section>
  );
}
