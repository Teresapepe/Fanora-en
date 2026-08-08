# Record Team Decisions and AI Usage

> Log date: 2026-07-23
> Project: Fanora Protocol

## Important Decisions the Team Made:

1. Defined the core problem as "how to turn scattered fan interaction data into an explainable fan profile." This week's Mini Demo prioritizes demonstrating the minimal loop of inputting simulated data and generating a score and profile card.
2. The MVP operates only one official Fanora community — users have a single global set of FAN, tier, quests, and identity, without building a multi-community management system.
3. The login approach is standardized on RainbowKit connecting the user's own wallet directly, creating a session via a one-time-use challenge and a wallet signature. Fanora never generates, exports, or stores a user's private key or seed phrase.
4. PostgreSQL is the source of truth for quests, FAN, tiers, and review status; frequently changing points and the full fan profile are not written on-chain.
5. On-chain responsibility is split across three contracts: the Gateway handles membership fees, a non-transferable ERC-721 represents the unique membership identity, and ERC-1155 represents memorial cards, quest Badges, and limited-edition fan NFTs.
6. "Spendable FAN" is separated from "lifetime accumulated FAN"; the membership tier is computed from the lifetime total and only ever increases — spending FAN on a purchase or NFT publish never lowers a tier already earned.
7. The AI Agent is only responsible for the fan profile, explanations, recommendations, content review, and NFT metadata drafts; it never directly modifies FAN, grants permissions, decides membership tier, sets NFT price or supply, and never holds a private key or directly controls the contract.
8. When a model isn't configured or a call fails, a reproducible deterministic rule fallback is used; when Pinata, the contract, or the operating wallet isn't configured, it's clearly recorded as pending configuration — never faking an AI call or an on-chain success.
9. During development, Monad Testnet, test wallets, and minimal-privilege configuration are used; mainnet deployment won't happen until the background retry, reconciliation, and permission-governance work is complete.

## Team Members:

- Ou Minghai (currently the only confirmed member): Founder, Product & Tech Lead, responsible for project direction, requirement trade-offs, full-stack development, test verification, and integrating results at each stage.
- To be recruited: notes and collaboration, user research / UI/UX / ops, and Web3 & contract-security members. As of this log, no other formal members have been confirmed.

## Why These Decisions Were Made:

- An explainable fan profile directly addresses community operators' problem of "struggling to quickly and fairly identify core fans," and it can be demoed and gather user feedback within 3 minutes.
- A single official community and a modular monolith architecture reduce complexity around permissions, data ownership, and deployment, matching our current manpower and MVP validation goals.
- Keeping the wallet private key in the user's own wallet reduces the risk of key leakage, custodial liability, and security compliance.
- Keeping high-frequency business data in the database, and writing only the membership identity and memorial assets that need public verification on-chain, balances verifiability, cost, privacy, and maintainability.
- Isolating AI output from rewards, permissions, and on-chain writes avoids letting an unstable or unexplainable model result directly change a user's assets.
- Using deterministic fallbacks and a testnet lets the demo keep working even when the model, IPFS, or on-chain configuration is missing, while keeping the results genuine and traceable.

## Features Removed or Postponed:

- Removed Web3Auth, Identity Token validation, embedded wallets, and private-key export — standardized on RainbowKit connecting a wallet directly instead.
- Removed the early `ProofOfFandomBadge` ERC-1155 SBT prototype, switching to three independent contracts: Gateway, ERC-721 membership identity, and ERC-1155 memorial assets.
- This week's Mini Demo doesn't integrate real community data from Discord, Telegram, X, etc. — first validating whether the profile is easy to understand and valuable using 3–5 sets of simulated data.
- Not building multi-community creation and switching, per-community FAN/tier/Badge/leaderboards, or multi-chain and cross-chain identity aggregation for now.
- Not building NFT auctions, an on-chain secondary market, royalties, a DAO, a protocol token, or a real airdrop for now.
- Not letting AI automatically change scores, automatically grant permissions, automatically set asset parameters, or directly send contract transactions for now.
- Not deploying to Monad mainnet for now; not building complex microservices, large-scale operations, or a full admin backend.

## What AI Helped Accomplish:

- Broke the initial project idea down into a PRD, technical architecture, MVP roadmap, module boundaries, and acceptance-checkable requirements.
- Helped discuss and narrow the LangGraph/AI Agent's responsibility scope, adding boundaries around permissions, keys, rewards, and on-chain operations.
- Helped design the data and API approach for wallet login, unified users, primary wallet, membership-fee verification, the FAN ledger, lifetime tier, and on-chain assets.
- Assisted with the FastAPI/LangGraph template rework, integrating the frontend Fanora pages with real APIs, the contract and Monad/Pinata adapters, database migrations, and adding test cases.
- Assisted implementing the AI workflows for the fan profile, Quest content review, quest recommendations, and NFT metadata/image drafts, preserving a rule-based fallback when the model is unavailable.
- Helped review code issues, added lint, type checks, unit tests, and build verification, and organized the README, delivery summary, demo guide, and LangGraph implementation notes.
- AI provided analysis, code drafts, and documentation organization; the final product direction, feature trade-offs, environment configuration, on-chain operations, test execution, and acceptance conclusions were confirmed by team members.

## What Checks or Changes the Team Made:

- The frontend has gone through TypeScript type checking, ESLint, configured tests, a production build, and manual smoke testing of major pages; the production build passes, with 4 remaining Hook/image-optimization warnings.
- The backend has gone through Ruff, Pyright, Pytest, database migrations, and core API checks; 21 current targeted tests pass, and the full test suite is still affected by missing seed images.
- The three contracts have passed 19 Hardhat tests, checking dynamic membership fees, SBT non-transferability, supply, per-wallet limits, time windows, claimKey, pausing, and metadata freezing.
- Manually verified that the frontend and backend can start, that the homepage and NFT marketplace render correctly, and re-checked the Monad Testnet contract addresses, ABIs, deployment transactions, and frontend/backend configuration sync.
- Removed private-key export and the old login path per our security boundaries, and added a one-time-use challenge, signature recovery, rate limiting, idempotency keys, and transaction-status recording.
- Modified the FAN tier algorithm to base tier determination on the lifetime accumulated value instead of the current balance, preventing a user's tier from regressing after spending.

## Current Known Issues:

1. The backend test seed data in a fresh environment depends on `resources/` images that are gitignored; a `FileNotFoundError` occurs when the specified assets are missing, preventing some full test runs from completing.
2. On-chain writes still mostly wait for confirmation within the HTTP request, still lacking a reliable background queue, automatic retries, chain-reorg handling, a persistent event listener, and full reconciliation.
3. Quest-limited Badges and concert memorial cards haven't yet completed eligibility claiming, operational creation, and the frontend display loop.
4. Failure compensation, refunds, delisting, content governance, and an admin UI for NFT publishing and purchasing aren't complete yet.
5. Raw NFT images can still be stored as Base64 in PostgreSQL; production needs to migrate to independent object storage and add quota, scanning, and cleanup policies.
6. Testnet operating permissions haven't yet been split into minimal-privilege accounts, and admin privileges haven't been migrated to a multisig.
7. Some homepage images still show aspect-ratio and LCP-optimization hints. The old "creates a wallet in the background" copy has already been cleaned up in this round of experience improvements.

## What's Planned Next:

1. Fix the seed-image dependency in fresh environments, providing committed assets or a deterministic fallback for missing material, and restore the full backend test suite.
2. Build a reliable task queue and dedicated worker, adding retries, replay, event listening, chain-reorg strategy, and a database/on-chain diff report for on-chain operations.
3. Complete the creation, eligibility validation, claiming, and frontend display loop for `CONCERT_CARD` and `TASK_LIMITED_BADGE`.
4. Complete the NFT edit, delist, failure-compensation, refund, content-governance, and admin operation pages.
5. Migrate raw uploaded media to independent object storage, and complete the split of operating-account permissions, key custody, alerting, and admin multisig.
6. Invite at least 3 testers to try the fan-profile Mini Demo, focusing on recording "was it easy to understand, was it credible, did it help identify core fans," then adjust the profile rules and demo scope based on the feedback.
