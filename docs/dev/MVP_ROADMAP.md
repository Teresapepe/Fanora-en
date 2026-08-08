# Fanora MVP Roadmap

> Version: v1.6\
> Last updated: 2026-07-23\
> Requirements baseline: [PRODUCT_REQUIREMENTS.md](./PRODUCT_REQUIREMENTS.md)\
> Architecture baseline: [ARCHITECTURE.md](./ARCHITECTURE.md)

## 1. Roadmap Principles

- PostgreSQL stores the business facts for users, tasks, FAN, lifetime level, the NFT marketplace, and on-chain operations.
- ERC-721 membership identity and ERC-1155 commemorative assets are implemented, tested, and deployed separately.
- On-chain writes are only submitted after the image and metadata have been successfully pinned to Pinata.
- The Agent does not modify FAN, level, permissions, publishing eligibility, or contract parameters.
- Page display, documentation completion, or a single successful transaction cannot substitute for idempotency, failure recovery, and reconciliation acceptance.

## 2. Current Baseline

### Completed

- Direct wallet connection via RainbowKit, one-time challenge, signature verification, and unified user and session.
- Dynamic-fee Gateway, on-chain payment verification, official membership activation, and admin fee changes/withdrawal.
- Single official community, creation, replies, likes, favorites, check-ins, tasks, and idempotent FAN transactions.
- Spendable FAN and lifetime accumulated FAN are separated; spending does not lower an already-earned membership level.
- LangGraph profiling, deterministic fallback, structured output, and run records.
- ERC-721 SBT membership identity, membership card generation/refresh, level metadata, and Pinata pinning.
- ERC-1155 contract, limited-edition fan NFT publishing, FAN purchase, likes/favorites, creator collections, and personal collection.
- Gateway, MembershipIdentity, and Collectibles have been deployed to Monad Testnet; the ABI and addresses are synced to the frontend and backend.
- 19 contract tests passing; the frontend can actually load the NFT marketplace and complete category filtering.

### Current Gaps

- Background queue, automatic failure retry, chain-reorg handling, persistent event listening, and full database/on-chain reconciliation.
- Claiming eligibility, operational creation, and the frontend closed loop for task-limited Badges and concert commemorative cards.
- Multi-wallet linking, primary wallet switching, and a recovery/migration strategy for the non-transferable identity.
- Fan NFT editing, delisting, failure compensation, refunds, content governance, and admin operations pages.
- Migrating raw uploaded media from PostgreSQL/Base64 to dedicated object storage, along with quotas, scanning, and cleanup.
- Splitting testnet operations roles, key custody, alerting, and admin multisig.

## 3. Phase A: Complete the On-Chain Reliability Loop

Goal: make the current membership card, NFT publishing, and purchase flows no longer dependent on a single HTTP request necessarily succeeding.

Deliverables:

1. A reliable task queue and dedicated Worker.
2. Automatic retry, backoff, final failure, and manual replay for `chain_operations`.
3. Persistent listening for membership identity, membership card, NFT token type, and mint events.
4. A chain-reorg confirmation strategy and a database/on-chain difference report.
5. A compensation or recovery strategy for failures during publishing fee, purchase deduction, and minting.

Exit criteria:

- Replaying the same operationId/claimKey does not cause duplicate minting or duplicate FAN deduction.
- The final result can still be recovered from the operation status after an HTTP timeout.
- On-chain events can reconstruct key database state and detect discrepancies.

## 4. Phase B: Complete Task Commemorative Assets

Goal: genuinely connect current in-app tasks with ERC-1155 rewards.

Deliverables:

1. Creation and management workflow for the `CONCERT_CARD` and `TASK_LIMITED_BADGE` types.
2. Claim eligibility driven by task completion, a list, or an on-chain credential.
3. End-to-end validation of claimKey, max supply, per-wallet cap, and claim time window.
4. Frontend task cards, claim progress, failure prompts, and personal collection display.

Exit criteria:

- Over-issuance, duplicate claiming, expired claiming, and arbitrary minting addresses are all rejected.
- Task records, FAN transactions, collection records, and on-chain events can all be cross-traced.

## 5. Phase C: Production-Grade Media and NFT Marketplace Governance

Goal: elevate the currently demoable fan NFT marketplace into a service that can run long-term.

Deliverables:

1. Migrate raw images to object storage; the database stores only object keys, hashes, and media metadata.
2. Malicious content scanning, per-user quotas, and cleanup policy, beyond MIME/file-signature/dimension validation.
3. NFT edit versioning, delisting, failure compensation, refund, or dispute-handling rules.
4. Audit views for creators and admins, without letting the Agent directly approve or execute on-chain operations.
5. Pinata pin status inspection, re-pinning, and Gateway availability monitoring.

Exit criteria:

- Large files and malicious files cannot bring down the API or database.
- Every publish, purchase, deduction, mint, failure, and compensation event is traceable.

## 6. Phase D: Identity and Operational Security

Goal: complete the wallet lifecycle and production permission governance.

Deliverables:

1. Multi-wallet linking and re-authentication.
2. High-risk confirmation for primary wallet switching, and SBT/non-transferable asset prompts.
3. Splitting operations roles, dedicated keys, or a secure signing service.
4. Migrating `DEFAULT_ADMIN_ROLE` to a multisig.
5. Metrics, logging, alerting, backups, and disaster-recovery drills.

Exit criteria:

- Leaking any single operations key does not grant all contract permissions at once.
- Wallet changes do not silently lose or incorrectly migrate a non-transferable identity.

## 7. Release Acceptance

1. Frontend type checking, lint, specific tests, and production build all pass.
2. Backend Ruff, Pyright, Pytest, and database migration checks all pass.
3. All three contracts compile, 19 tests pass, and the testnet configuration is re-verified.
4. Manual smoke testing of wallet login, dynamic fee, membership card, NFT marketplace filtering, publishing, purchase, and personal collection.
5. Item-by-item sign-off against the completion definition in [PRODUCT_REQUIREMENTS.md](./PRODUCT_REQUIREMENTS.md).

## 8. Not Yet Included in the MVP

- Multi-community creation, community list search, and community switching.
- Splitting FAN, tasks, levels, Badges, and leaderboards per community.
- Multi-chain and cross-chain identity aggregation.
- Writing the complete points ledger, task history, or fan profile on-chain.
- NFT auctions, an on-chain secondary market, royalties, and cross-platform trading aggregation.
- A DAO, protocol token, and a real airdrop.
- AI auto-adjusting scores, auto-approval, or directly controlling contracts.
- A Monad mainnet deployment without a security assessment.
