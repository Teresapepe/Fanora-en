# Improve the Project Based on Feedback

> Project: Fanora Protocol
> Completion date: 2026-07-23

## Feedback Received:

While preparing outreach materials and reviewing the first-time experience path, we found that the homepage's "join flow" description didn't match the current product implementation:

- The page said "quickly join with email or a social account, and the system will create and link a Web3 wallet in the background," which could easily make testers think Fanora creates, custodies, or has access to a user's wallet keys.
- The page said "the LangGraph Agent continuously updates Fan Token," which could easily make users think the AI can directly change a points balance.
- "Unlock on-chain Badge" didn't clarify the difference between the ERC-721 membership identity and ERC-1155 quest mementos.

These issues have already been logged in the project delivery summary and the experience-prep document. As of this revision, we haven't received any verifiable feedback from external testers yet; this round focuses on fixing issues we've already confirmed cause confusion.

## Improvements Made:

1. Changed the homepage's first step from "Join Fans Club" to "Connect your own wallet," making clear the user connects an existing wallet like MetaMask or WalletConnect via RainbowKit.
2. Changed the bottom safety note to: the user always uses their own wallet; the login signature costs no gas and never authorizes an asset transfer; Fanora never reads or stores a private key or seed phrase.
3. Clarified FAN's source as "quests grant it after server-side rule verification," while making clear the Agent is only responsible for profile analysis and explanation — it never directly modifies the balance.
4. Changed step four to "Accumulate an on-chain identity," distinguishing the ERC-721 membership identity driven by lifetime FAN from the ERC-1155-recorded quest mementos.
5. Added a homepage wallet-copy regression test, to prevent old claims like "creates a wallet in the background" or "the Agent modifies FAN" from reappearing.

This round of changes touched:

- `frontend/data/fanora.ts`
- `frontend/components/homes/common/Process.tsx`
- `frontend/tests/wallet-login-routing.test.ts`

Verification results:

- Wallet-login targeted tests: all 4 passing.
- TypeScript type check: passing.
- ESLint check on the files changed this round: passing.

## Before/After Comparison:

| Scope | Before | After |
| --- | --- | --- |
| Entry method | Join via email or social account, with the system creating a wallet in the background | The user connects their own wallet via RainbowKit, completing one gas-free login signature |
| Wallet ownership | Implied Fanora would create or manage the user's wallet | Made clear the wallet is managed by the user, and Fanora never reads or stores the private key or seed phrase |
| FAN granting | Copy implied the LangGraph Agent would continuously update FAN | Made clear FAN is granted by deterministic server-side rules, and the Agent never directly modifies the balance |
| On-chain assets | Uniformly called "on-chain Badge" | Distinguished the ERC-721 membership identity from ERC-1155 quest mementos |
| Risk disclosure | The join flow didn't clearly explain the signature's permissions | Made clear the login signature costs no gas and never authorizes an asset transfer |

## Issues That Still Remain:

1. We haven't yet completed real testing with at least 3 testers outside the team, so we still need to confirm whether the new copy actually lowers the comprehension cost around wallet and AI permissions.
2. Some homepage images still trigger aspect-ratio and LCP-optimization warnings.
3. On-chain writes still lack a reliable background queue, automatic retries, chain-reorg handling, and full reconciliation; user feedback during long wait times still needs improvement.
4. The claiming and frontend display loop for quest-limited Badges and concert memorial cards isn't complete yet.
5. Full backend tests in a fresh environment are still affected by missing seed images.
6. Once real user feedback is collected, we'll need to identify the top 1–3 priority improvements for the next round based on recurring issues.
