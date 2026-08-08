# Fanora Protocol Product and Development Requirements Document

> Project name: Fanora Protocol\
> Project positioning: an AI-Agent-driven Web3 on-chain fan identity and interaction platform\
> Document version: v1.6\
> Document date: 2026-07-23\
> Requirements status: the community, Fan Token, AI profiling, three-contract, and NFT core paths are complete and deployed to Monad Testnet; event reconciliation, task Badges, and production governance are ongoing\
> Core network: Monad Testnet (MVP)\
> Documentation entry point: [README.md](./README.md)

## 1. How to Use This Document

- `[ ]` means not yet completed.
- `[x]` means completed and verified at the current stage.
- Every requirement carries a unique ID; submitted code, test records, and pitch materials should reference the corresponding ID.
- `MVP` means required for the first demoable version, `P1` means an enhanced version, `P2` means a longer-term capability.
- A requirement can only be signed off once the feature is implemented, the acceptance criteria are met, and the related tests pass.

### 1.0 2026-07-23 Completion Log

- Removed the frontend and backend Web3Auth login, Identity Token validation, embedded wallet, and private-key export logic; login now uniformly uses direct wallet connection via RainbowKit.
- Completed wallet connection, one-time challenge, wallet signature, `POST /auth/wallet` session creation, and Gateway membership payment; the platform never touches a user's private key.
- Completed community creation, multi-image Markdown, comment replies, image preview, paginated loading, task animations, and dynamic homepage content.
- Completed the Fan Token publish/reply/like/favorite rules and the interplay between the check-in calendar and points/levels.
- Completed the Gateway, ERC-721 membership identity, and ERC-1155 commemorative asset contracts along with 19 Hardhat tests.
- Completed the separation of spendable FAN from lifetime accumulated FAN, so spending does not lower an already-earned membership level.
- Completed membership card generation/refresh, limited-edition fan NFT publishing, likes/favorites, creator collections, FAN purchasing, ERC-1155 minting, and collectible avatar setting.
- All three contracts have been deployed to Monad Testnet, with the ABI, addresses, roles, blocks, and frontend/backend environment variables synced via script.
- See [DELIVERY_SUMMARY_2026-07-23.md](./DELIVERY_SUMMARY_2026-07-23.md) for full evidence and remaining work.

### 1.1 2026-07-20 Completion Log

- This phase had implemented third-party quick login; as of 2026-07-22 it has been replaced by direct wallet signature login via RainbowKit.
- Completed the data models for users, login identities, primary wallet, user profile, roles, login challenges, sessions, community, and community members, syncing the PostgreSQL migration to `20260720_0002`.
- Completed the `/login` and `/profile` frontend pages, the unified Axios request layer, profile maintenance, public-scope control, public community browsing, and the join-community interaction.
- This phase had implemented embedded wallet private-key export; as of 2026-07-22 it was removed together with third-party quick login, and wallet backup is now handled solely within the user's own wallet app.
- Completed the real-data path for the homepage's membership levels and Badge growth: `membership_levels` stores the Badge image address, `GET /api/v1/membership-levels` returns enabled levels, and the frontend uses Axios to display the database threshold, image, current level, and gap to the next level, no longer using Badge mock data; the display layer references the `CharecterSlider` template, using a dynamic colored outline, Coverflow, fade-in-on-load, and an auto-looping carousel.
- Reused the template `Intro`'s floating Web3 icons for the popular fan tasks module, and `Statictis`'s purple gradient asset for the membership level and Badge growth background.
- Added an on-chain fee threshold for official membership (1 MON by default, adjustable by the fund administrator): registered users default to "pending membership," and the backend activates official membership only after verifying the Monad Testnet payment's sending primary wallet, the Gateway contract, the event amount, the chain ID, the transaction status, and the confirmation count; users who have not joined see a payment button on the homepage, with check-in and task entry points all redirecting to the payment page.
- Passed backend authentication tests, frontend ESLint, TypeScript checks, production build, and local frontend/backend health checks. Automated tests exporting a real private key were not run, to avoid exposing a key in test output or logs.
- Identity-related work not yet signed off mainly includes: full WalletConnect integration testing, an explicit chain-switching experience, wallet linking/primary wallet switching, a creator management frontend, and more complete authentication boundary tests.

### 1.2 2026-07-20 On-Chain Asset Architecture Decision

- Fanora's core membership identity uses a non-transferable ERC-721. Each official member's primary wallet holds at most one identity NFT; when points reach a level threshold, the same token's level and metadata are updated, rather than expressing an upgrade through repeated burn-and-remint.
- Concert commemorative cards, user-applied custom NFT commemorative badges, and limited Badges earned after completing a task use ERC-1155. A single contract can manage multiple asset types, issuance caps, and per-wallet claim limits.
- Fan Token points, level thresholds, task status, and review status use PostgreSQL as the business source of truth — frequently changing point balances are not written on-chain.
- NFT images and metadata are uploaded by the Fanora Backend to the Pinata IPFS Platform; the contract stores `ipfs://CID`, and the Pinata JWT, API Secret, and operations signing private key must never enter the frontend.
- The early `ProofOfFandomBadge` ERC-1155 SBT prototype has been removed; the official implementation uses three contracts with independent responsibilities: the membership payment Gateway, the ERC-721 identity, and the ERC-1155 commemorative assets.

### 1.3 2026-07-20 Single Official Community Scope Decision

- The MVP operates only one fixed Fanora official community, with no product capability to create, delete, search, paginate, or switch between multiple communities.
- Each user maintains only one global Fan Token balance and one global level system; tasks, ERC-721 membership identity, and ERC-1155 Badges are not split by community.
- Creators only maintain the official community's profile, global tasks, and commemorative asset drafts — no multi-community ownership or multi-admin permission system is built.
- The existing `communities`, `community_members`, and plural APIs can remain temporarily as a compatibility implementation, but must not be further extended with multi-community business logic.

## 2. Product Positioning and Goals

- [x] `OBJ-001 [MVP]` Establish a "direct wallet connection, signature login" identity system; acceptance: the user connects a supported wallet via RainbowKit, signs a one-time challenge to create a session, and every activated account is bound to a single unique primary wallet address.
- [x] `OBJ-002 [MVP]` Establish a verifiable interaction task system between creators and fans; acceptance: creators can publish tasks, fans can participate, and the backend can verify and record the results.
- [x] `OBJ-003 [MVP]` Establish a growth system linking points, level, and membership identity; acceptance: completing a task produces a point transaction, and once the lifetime total reaches a threshold, the user's unique ERC-721 membership identity level and metadata can be synced.
- [x] `OBJ-004 [MVP]` Establish an AI fan identity profiling Agent; acceptance: the Agent can output an identity score, fan type, and explanation based on structured behavioral data.
- [x] `OBJ-005 [MVP]` Implement Proof of Fandom; acceptance: users can prove their official membership status, current level, and a long-term contribution summary via a non-transferable ERC-721 membership identity NFT.
- [ ] `OBJ-006 [P1]` Provide creators with lightweight task management, fan lookup, and basic data statistics; acceptance: creators can manage their own tasks and view real statistics, without an Agent-driven operations decision backend.
- [ ] `OBJ-007 [P2]` Open up Fanora identity credentials for combination with third-party applications; acceptance: external applications can query a user's Badges and public identity summary via the contract or a public API.
- [x] `OBJ-008 [MVP]` Establish an ERC-1155 fan commemorative asset system; acceptance: the contract supports concert commemorative cards, limited-edition fan NFTs, custom commemorative badges, and task-limited Badges, and enforces issuance count and per-wallet claim limits on-chain; the task Badge and concert card business claim flows are still tracked separately.

## 3. Core Concepts

| Concept | Definition |
| ----------------- | ---------------------------------------- |
| Fan Identity | A fan identity centered on the unified user and primary wallet, formed by combining tasks, points, behavior, the membership identity NFT, and commemorative assets. |
| Proof of Fandom | A mechanism that combines long-term participation, genuine interaction, early support, and contribution records into a verifiable identity credential. |
| Fan Profile | The fan profile generated by the Agent, including activity, loyalty, influence, contribution, risk, and fan type. |
| Membership Identity NFT | A unique ERC-721-based membership identity; the tokenId stays stable, and level upgrades only update the level state and metadata. |
| Fan Collectible | An ERC-1155-based concert commemorative card, limited-edition fan NFT, custom commemorative badge, or task-limited Badge. |
| Limited Badge | A limited ERC-1155 Badge obtained after a user completes a designated task, constrained by total supply, time, and per-wallet count. |
| SBT | A soulbound identity credential that ordinary users cannot transfer; Fanora's ERC-721 membership identity must be an SBT. |
| NFT Metadata | The JSON document describing an NFT's name, image, attributes, provenance, and public proof summary, with each version identified by an IPFS CID. |
| Pinata IPFS Platform | The IPFS file upload, pinning, and Gateway service used by Fanora; the platform key is held only by the backend. |
| Official Community | Fanora's MVP operates only one fixed official fan community; tasks, points, levels, and Badges all use the platform's global configuration. |
| Direct Wallet | A MetaMask, WalletConnect, or other compatible wallet the user connects via RainbowKit. |
| Primary Wallet | The primary wallet Fanora uses to receive Badges and identify on-chain identity. |
| Identity Abstraction | Business modules recognize only the unified user and primary wallet, without being aware of the specific login method. |

### 3.1 LangGraph Usage Scope

- [x] `SCOPE-AGENT-001 [MVP]` LangGraph is used only for fan profiling, identity score explanation, and fan task recommendations; acceptance: the admin backend API never calls the Agent for permission or operations decisions. The current profiling graph has explicit nodes from database data preparation, score classification, and LLM enrichment, through to task recommendation and result persistence.
- [x] `SCOPE-AGENT-002 [P1]` LangGraph can generate a name, description, and metadata draft for an ERC-1155 commemorative badge; acceptance: the draft must be confirmed by the creator before entering the issuance flow, and the ERC-721 membership level is still decided by deterministic point rules. The current draft endpoint does not accept price or supply, and does not auto-publish or write on-chain.
- [x] `SCOPE-AGENT-003 [MVP]` LangGraph does not participate in role management, task publishing approval, point modification, audit handling, or on-chain transaction retries. The Agent only returns a structured judgment or draft; rewards and on-chain operations are executed by deterministic business services.
- [x] `SCOPE-AGENT-005 [P1]` LangGraph can be used for quality review of community-published content and task-completion replies; acceptance: the review conclusion directly determines whether the corresponding Fan Token points are issued. When rejected or escalated to manual review, the participation status remains "claimed," and the user can revise and resubmit.
- [ ] `SCOPE-AGENT-004 [MVP]` The creator backend stays lightweight; acceptance: the MVP only provides task management, basic statistics, a fan list, and Badge draft confirmation.

## 4. User Roles and Permissions

- [ ] `ROLE-001 [MVP]` Support the ordinary fan `fan` role; acceptance: can log in, participate in tasks, and view points, profile, and Badges, but cannot perform creator or admin operations.
- [ ] `ROLE-002 [MVP]` Support the creator `creator` role; acceptance: can manage the Fanora official community's tasks, content, and commemorative asset drafts, without the ability to create a second community or manage an independent community points system.
- [ ] `ROLE-003 [MVP]` Support the operations account `operator` role; acceptance: can only perform controlled ERC-721 identity minting/upgrading and ERC-1155 commemorative asset minting operations after backend verification.
- [ ] `ROLE-004 [MVP]` Support the admin `admin` role; acceptance: provides only necessary operations such as roles, failed tasks, on-chain transactions, and audit records, without building a complex operations backend.
- [ ] `ROLE-005 [MVP]` Implement backend resource permission checks; acceptance: an ordinary fan cannot access creator or admin endpoints, and a creator cannot perform role, point-correction, contract-permission, or system-configuration operations.
- [ ] `ROLE-006 [P1]` Support the same wallet holding both a fan and a creator identity at once; acceptance: the user can switch workspaces, without permissions leaking between them.

## 5. MVP Core Business Loop

- [x] `FLOW-001 [MVP]` The user selects and connects an existing Web3 wallet via RainbowKit.
- [x] `FLOW-002 [MVP]` The wallet user completes signature verification via a one-time challenge, and is taken directly to `/collection` upon success.
- [x] `FLOW-003 [MVP]` The backend verifies the login credential, ensures the account is bound to a unique primary wallet, and creates a unified session.
- [ ] `FLOW-004 [MVP]` The user joins the Fanora official community and claims a check-in or on-chain-verified task.
- [ ] `FLOW-005 [MVP]` The user submits the task result, and the backend verifies it via rules or on-chain data.
- [ ] `FLOW-006 [MVP]` Once verified, a task-completion record and a non-repeatable point transaction are written.
- [ ] `FLOW-007 [MVP]` The Agent updates the identity score and fan type based on the latest behavioral data.
- [ ] `FLOW-008 [MVP]` The system determines eligibility for a first-time ERC-721 membership identity mint, a level update, or an ERC-1155 limited Badge claim, based on deterministic rules.
- [ ] `FLOW-009 [MVP]` The backend generates the NFT metadata, uploads and pins the image and metadata to Pinata, and saves the CID and version record.
- [ ] `FLOW-010 [MVP]` The backend's operations account calls the Monad contract to complete the ERC-721 identity mint/upgrade or the ERC-1155 commemorative asset mint.
- [ ] `FLOW-011 [MVP]` The frontend Dashboard displays the user's points, level, fan profile, ERC-721 membership card, ERC-1155 commemorative cards, and limited Badges.

## 6. Functional Requirements

### 6.1 Direct Wallet Connection and Signature Identity

- [x] `AUTH-001 [MVP]` Provide a direct wallet connection entry point via RainbowKit; acceptance: supports multiple compatible wallets such as MetaMask and WalletConnect.
- [x] `AUTH-002 [MVP]` Automatically initiate the login challenge signature after wallet connection; acceptance: no separate "wallet signature login" button click is required.
- [x] `AUTH-003 [MVP]` Enforce the wallet-binding invariant; acceptance: an account without a primary wallet address cannot be activated, and cannot claim tasks, earn points, or receive a Badge.
- [x] `AUTH-004 [MVP]` The login signature uses wording an ordinary user can understand; acceptance: it clearly states the signature incurs no gas and does not authorize any asset transfer.
- [x] `AUTH-005 [MVP]` The Fanora frontend and backend must never generate, request, store, or log a user's wallet private key or mnemonic; acceptance: keys are managed entirely by the user's wallet app.
- [x] `AUTH-006 [MVP]` The backend independently verifies the wallet signature; acceptance: the recovered address must match the wallet bound to the challenge — the address claimed by the frontend is never trusted.
- [x] `AUTH-011 [MVP]` The backend generates a one-time random challenge for the logging-in wallet; acceptance: the challenge has an expiry, is bound to the wallet address, and becomes invalid immediately after use.
- [x] `AUTH-012 [MVP]` The wallet signature message includes the domain, wallet address, nonce, chain ID, issue time, and expiry time.
- [x] `AUTH-013 [MVP]` The backend verifies the wallet signature; acceptance: login is only allowed when the signing address, message content, nonce, and validity period are all correct.
- [x] `AUTH-014 [MVP]` All RainbowKit wallets uniformly create a Fanora session; acceptance: business modules only read the unified user ID and primary wallet, without caring about the specific wallet brand.
- [x] `AUTH-015 [MVP]` A given wallet address can only be bound to one Fanora user; acceptance: concurrent registration, case differences, and duplicate linking cannot create multiple identities.
- [ ] `AUTH-016 [P1]` Support linking an external wallet after login; acceptance: re-authentication is required before linking, and the target wallet must sign to prove ownership.
- [ ] `AUTH-017 [P1]` Support switching the primary wallet; acceptance: switching requires high-risk-action confirmation, and clearly warns that any existing ERC-721 membership identity SBT and non-transferable Badges cannot be automatically migrated.
- [x] `AUTH-018 [P1]` Wallet recovery and export are the responsibility of the user's wallet app; acceptance: Fanora pages provide no private-key export entry point, and never touch any plaintext key material.
- [ ] `AUTH-019 [P1]` Support gas sponsorship or account abstraction; acceptance: an ordinary user claiming a membership card or Badge does not need to understand or hold MON, with fees and limits controlled by server-side policy.
- [x] `AUTH-020 [MVP]` Support logout; acceptance: after logging out, the server-side session and provider session are invalidated per policy.
- [x] `AUTH-021 [MVP]` Enforce rate limiting on the challenge, signature verification, and wallet login endpoints, and log security events.

### 6.2 Users, Creators, and the Official Community

- [x] `USER-001 [MVP]` Create a unified user on first login; acceptance: the user record is separate from the login-identity and wallet records, and the primary wallet address is stored in checksum format with a uniqueness constraint.
- [x] `USER-002 [MVP]` Users can set a nickname and avatar; acceptance: nickname length, image type, and size are all restricted; when no avatar has been uploaded, Boring Avatars generates a stable default avatar based on the user ID.
- [ ] `USER-003 [MVP]` A user's homepage displays their address, level, points, fan type, ERC-721 membership card, and ERC-1155 commemorative assets; acceptance: public and private information are strictly separated.
- [x] `USER-004 [MVP]` Users can view their own point transaction details; acceptance: each record includes the source, amount, time, and associated task.
- [x] `USER-005 [P1]` Users can configure the scope of their public profile; acceptance: private profile fields cannot be read via the public user endpoint, and public responses never return private fields such as email.
- [x] `CREATOR-001 [MVP]` Admins can grant the creator identity; acceptance: ordinary users cannot self-elevate their own permissions.
- [x] `CREATOR-002 [MVP]` Creators can maintain the single Fanora official community's profile; acceptance: they can edit the name, description, and logo, but the system provides no entry point to create, delete, or switch between multiple communities.
- [ ] `CREATOR-003 [MVP]` Creators can manage platform-global tasks and ERC-1155 commemorative asset drafts; acceptance: all tasks, Fan Token, levels, and Badges use the same single Fanora configuration, without introducing a community namespace.
- [x] `COMMUNITY-001 [MVP]` The product displays only a single fixed Fanora official community; acceptance: the homepage and user profile display the official community directly, without a community list, search, pagination, or multi-community switching.
- [x] `COMMUNITY-002 [MVP]` Users can idempotently join or follow the Fanora official community; acceptance: the frontend and backend are integrated, and a database uniqueness constraint guarantees a repeated action does not produce a duplicate member record.
- [x] `COMMUNITY-003 [MVP]` The existing `communities` and `community_members` data structures are used only for the official community's profile and users' join relationships; acceptance: the MVP environment enables only a single official community record, without developing multi-community business rules.
- [x] `MEMBERSHIP-001 [MVP]` After registration completes, the user's status is "pending membership," and they are not counted toward Neuro Newbie or any other official membership level.
- [x] `MEMBERSHIP-002 [MVP]` After a user pays the Gateway's currently configured fee, the backend reads the Monad transaction and verifies the sender is the current primary wallet, the target is the payment contract, the event amount matches the transaction amount, the transaction succeeded, and the confirmation count meets the requirement.
- [x] `MEMBERSHIP-003 [MVP]` The same transaction hash and the same user can only activate official membership once, with the confirmation record stored in the database.
- [x] `MEMBERSHIP-004 [MVP]` Users who have not paid cannot participate in check-ins or tasks via the current frontend entry points — those entry points all redirect to `/membership/join`; the backend provides a `require_official_member` dependency for subsequent task endpoints to enforce.
- [x] `MEMBERSHIP-005 [MVP]` The homepage, Header, and payment page display a dynamic fee-payment entry point or official-level status based on the backend's `is_official_member` flag.
- [x] `MEMBERSHIP-006 [MVP]` An ERC-721 identity is created once a user becomes an official member; acceptance: at most one valid membership identity token exists per Fanora user and per primary wallet.
- [x] `MEMBERSHIP-007 [MVP]` Once lifetime accumulated FAN reaches a new level threshold, the identity upgrade can be synced; acceptance: the original token's level and metadata URI are updated, the tokenId and holder remain unchanged, and a repeated operationId does not produce a duplicate upgrade transaction.
- [x] `MEMBERSHIP-008 [MVP]` PostgreSQL is the source of truth for points and levels; acceptance: the contract stores only the publicly verifiable current level/version — not the full point transaction history or a frequently changing real-time point balance.

### 6.3 Fan Interaction Tasks

> 2026-07-20 addendum: the official community provides a dedicated task cards page and a creation waterfall-feed page; creations support likes and favorites, and comments support likes and up to two levels of replies. Interaction facts are all recorded server-side, without relying on frontend counts.

> 2026-07-20 multi-mode task addendum: the homepage's `recentActivities`, `fanMissions`, and the community task center all use a unified task catalog; the current automatic-completion modes include daily check-in, replying to a designated post, publishing a creation, and a dedicated event page. FEAR and DREAMS provides a dedicated commemorative ticket page; this phase only issues in-app FAN, with the same path to be extended later for an NFT contract claim — the frontend preview should not be treated as an on-chain asset.
 
> 2026-07-20 creation editing addendum: the creation body uses a Markdown editor with live preview; the cover image is a separate field, with local images saved as a Base64 data URL capped at 1 MB. The article detail page first shows the centered title and author, then the large cover image, then safely renders the Markdown body; raw HTML within the body is not executed.

> 2026-07-20 imagery addendum: task and official community seed content preferentially uses images from the repository's `resources` directory and its subdirectories; during the prototype stage, images are converted into a Base64 data URL and stored in the task display JSON or the post's cover field. In production, this should be replaced with object storage, to avoid putting a large volume of media binaries into the business database long-term.

#### 6.3.1 Community Creation and Discussion

- [x] `COMMUNITY-CONTENT-001 [MVP]` `/community/creations` uses a Markdown editor to publish creations; acceptance: supports edit and preview modes, GFM tables, lists, blockquotes, links, and code, and does not execute raw HTML in the body.
- [x] `COMMUNITY-CONTENT-002 [MVP]` Creations support multi-image upload; acceptance: up to 6 JPEG, PNG, WebP, or GIF images per post, each capped at 1 MB, stored in `image_urls`, with the first image doubling as the list cover.
- [x] `COMMUNITY-CONTENT-003 [MVP]` Post details use Swiper to display multiple images; acceptance: pagination dots are shown at the bottom when there are multiple images, all images can be browsed by swiping, and a meaningless pagination control is not shown for a single image.
- [x] `COMMUNITY-CONTENT-004 [MVP]` After a user claims a `content_publish` task, the editor injects the task's `#TaskTitle` tag into the Markdown body; acceptance: the tag is injected only once per time the editor is opened, no separate Badge is shown, the user can delete it, and it is not force-reinserted on submit.
- [x] `COMMUNITY-CONTENT-005 [MVP]` The backend validates content-publishing tasks using the task-title tag, the allowed content category, and claim status; acceptance: content missing the tag can still be published normally, but cannot complete the corresponding task or earn that task's reward.
- [x] `COMMUNITY-CONTENT-006 [MVP]` The "Publish a Creation" button in the `/community` creation-community module navigates to `/community/creations?composer=1`; acceptance: for an official member who has already joined the community, the full creation editor opens; when permission requirements aren't met, an existing login or join-membership entry point is shown instead.
- [x] `COMMUNITY-CONTENT-007 [MVP]` The top-level comment editor on the post detail page is placed after all loaded comments; acceptance: no fixed right-side comment sidebar is used, and both top-level comments and child comments support a Markdown body and multi-image upload.
- [x] `COMMUNITY-CONTENT-008 [MVP]` Top-level comments load 10 per page; acceptance: "Load more comments" requests the next page, child replies are returned together with their parent top-level comment, and the comment tree is never split across pages.
- [x] `COMMUNITY-CONTENT-009 [MVP]` Each comment can expand a reply editor in place; acceptance: at most two levels of comments are supported, a reply to a child comment still belongs to its top-level comment, and comment likes and automatic task settlement remain functional.
- [x] `COMMUNITY-CONTENT-010 [MVP]` Comment images are displayed as roughly 150px thumbnails; acceptance: clicking opens an enlarged preview via `PreviewModal`, with next/previous navigation when a single comment has multiple images.
- [x] `COMMUNITY-CONTENT-011 [MVP]` Special `page_action` events such as `fear-and-dreams` are submitted with Markdown and multiple images; acceptance: the body and image list are saved to `TaskParticipation.submission`, with task status and FAN issuance logic unchanged.
- [x] `COMMUNITY-CONTENT-012 [MVP]` Community media and special task submissions use official data fields; acceptance: `CommunityPost.image_urls`, `CommunityReply.image_urls`, and `TaskParticipation.submission` were established via migration `20260721_0015`, and the default task-title tagging rule was established via migration `20260721_0016`.

#### 6.3.2 Homepage Dynamic Content

- [x] `HOME-DYNAMIC-001 [MVP]` The homepage `CoverFlowSlider` dynamically fetches popular posts via `GET /community/posts?sort=hot`; acceptance: popularity combines comments, likes, favorites, and update time, and clicking a card opens the corresponding post.
- [x] `HOME-DYNAMIC-002 [MVP]` The homepage's "Popular Fan Tasks" section dynamically fetches tasks via `GET /tasks`; acceptance: sorted by participant count and reward, with clicking a task navigating to the interaction page configured in its `presentation.action_url`.
- [x] `HOME-DYNAMIC-003 [MVP]` The homepage's popular-posts CoverFlow keeps looping continuously; acceptance: at least 12 looping slides are generated with extra loop buffer retained, so no large blank area appears in either track when scrolled to any position on desktop.

- [x] `TASK-001 [MVP]` Creators can create a task draft; acceptance: a task includes a title, description, type, start time, end time, reward points, verification rule, and participation limit.
- [x] `TASK-002 [MVP]` Creators can publish, pause, and end a task; acceptance: state transitions follow the valid order of draft, published, paused, and ended.
- [x] `TASK-003 [MVP]` Support a daily check-in task; acceptance: the same user can only complete it once per calendar day.
- [ ] `TASK-004 [MVP]` Support an on-chain asset holding verification task; acceptance: the backend queries the actual holding status via web3.py against the specified contract and block height.
- [ ] `TASK-005 [MVP]` Support an on-chain transaction verification task; acceptance: the transaction's chain ID, sender, recipient, status, and confirmation count all satisfy the rule.
- [x] `TASK-006 [MVP]` Support in-platform interaction tasks; acceptance: task behavior must be recorded server-side — a frontend-submitted result cannot simply be trusted.
- [x] `TASK-006A [MVP]` In-platform interaction tasks support four deterministic completion modes: check-in, reply, content publishing, and a dedicated page; acceptance: each mode writes a task audit entry and a unique point transaction, and modes not yet implemented (streak, offline, on-chain) are clearly shown as coming soon.
- [ ] `TASK-007 [P1]` Support manually reviewed tasks; acceptance: users can submit text or image evidence, and creators can approve or reject with a stated reason.
- [x] `TASK-011 [MVP]` Fans can browse available tasks; acceptance: expired, not-yet-started, ineligible, and completed tasks all have a clear status.
- [x] `TASK-012 [MVP]` Fans can claim a task; acceptance: a duplicate claim does not create a duplicate record.
- [x] `TASK-013 [MVP]` Fans can submit a task result; acceptance: the submitted content is format-validated and the submission time is recorded.
- [x] `TASK-014 [MVP]` The backend uses idempotent task verification; acceptance: a duplicate request does not complete the task or issue the reward twice.
- [x] `TASK-015 [MVP]` A task result supports pending-verification, approved, rejected, and rewarded states; acceptance: every state change writes an audit record. Reply tasks that currently need no manual review use an automatic "claimed → rewarded" verification path with an audit log.
- [x] `TASK-016 [MVP]` A verification failure returns an understandable reason; acceptance: the error message does not leak internal keys, rule-bypass methods, or other users' data.
- [ ] `TASK-017 [P1]` Support task prerequisites; acceptance: conditions such as a minimum level, a specified Badge, time since official membership, or time since joining the official community can be configured.
- [ ] `TASK-018 [P1]` Support a total task quota and a per-user count limit; acceptance: concurrent participation does not over-issue quota or rewards.
- [x] `TASK-019 [MVP]` A task can be configured with one ERC-1155 limited-Badge reward; acceptance: the configuration includes token type, total supply, claim time window, per-wallet cap, and a snapshot of the task-completion condition. FEAR and DREAMS has already fixed the reward version, category, image, supply, claim window, and per-wallet cap within the task rule.
- [x] `TASK-020 [MVP]` Once task verification passes, a limited-Badge minting task is idempotently created; acceptance: the same user, task, and reward version produces only one successful mint, with the point reward and NFT reward tracked as separate statuses. Both the uniqueness constraint and the claim key include the task, user, and reward version.
- [x] `TASK-021 [P1]` Establish an AI-review-based creation-publishing reward mechanism; acceptance: after a user publishes content in the creation community, the AI Agent automatically reviews content quality (relevance, originality, compliance), and points are issued once the review passes.
- [x] `TASK-022 [P1]` Establish an AI-review-based task-reply reward mechanism; acceptance: task reply content is automatically reviewed by the AI Agent (anti-spam and content-relevance checks), and the review conclusion determines whether point rewards are issued.

### 6.4 Fan Token, Experience, and Levels

- [x] `FAN-TOKEN-001 [MVP]` The system externally defines points uniformly as Fan Token (FAN); activity rewards, personal balance, and level thresholds are displayed with an ETH diamond icon; it is currently an in-app point unit with 0 decimal precision, not representing real ETH or an issued ERC-20.
- [x] `POINT-001 [MVP]` Establish a point transaction ledger that cannot be directly modified; acceptance: the point balance is derived by summing the ledger, with each entry carrying a unique business idempotency key.
- [x] `POINT-002 [MVP]` Points are automatically added once task verification passes; acceptance: the issued amount matches the reward snapshot saved when the task was published.
- [x] `POINT-003 [MVP]` Support admin point corrections; acceptance: corrections can only be made via a new positive or negative adjustment entry — historical records can never be deleted.
- [x] `POINT-004 [MVP]` Each user maintains only one global Fan Token balance; acceptance: task, check-in, and activity rewards are all written to the same point ledger, without creating a per-community point account.
- [x] `LEVEL-001 [MVP]` Support database-configured level thresholds; the current levels are Newborn, Mild Neuro, Moderate Neuro, Severe Neuro, Terminal, and Incurable, plus the administrative-only level Neuro Leader, which is not earned via points.
- [x] `LEVEL-002 [MVP]` A regular member's level is automatically recalculated by a PostgreSQL trigger whenever `user_profiles.fan_token_balance` changes; the administrative Neuro Leader identity is never overridden by the Token balance.
- [x] `POINT-RULE-001 [MVP]` Establish a database-configured point-rule set, covering registration, check-in, content, activity, community contribution, invitations, on-chain behavior, and violation deductions, storing the verification method, repeat policy, daily/monthly caps, and review requirement.
- [x] `POINT-RULE-002 [MVP]` A user earns 1 FAN for publishing a post comment or child reply meeting the format requirements; acceptance: each reply produces exactly one `post-reply` point transaction, and a duplicate request does not issue a duplicate reward.
- [x] `POINT-RULE-003 [MVP]` A user earns 1 FAN the first time they like a post; acceptance: the reward is idempotent per user and post — unliking and re-liking does not re-reward, and favoriting or comment likes do not trigger this rule.
- [x] `POINT-RULE-004 [MVP]` A user earns 5 FAN for successfully publishing a community post; acceptance: each post produces exactly one `post-publish` point transaction, with the content-publish task reward tracked separately from the base publishing reward and both can be issued at once.
- [x] `POINT-RULE-005 [MVP]` When a post is favorited for the first time by a given user, the post's author earns 1 FAN; acceptance: the same favoriter un-favoriting and re-favoriting does not re-reward, an author favoriting their own post is not rewarded, and each post is rewarded for at most the first 10 valid favorites.
- [ ] `POINT-RULE-006 [MVP]` A user earns 50 FAN the first time they successfully mint an ERC-721 membership identity NFT; acceptance: the `membership-nft-mint` rule has entered the rule set, and going forward it may only be triggered by a successful on-chain minting receipt, issued once per user, and never triggered merely by membership-payment confirmation as a substitute for a successful mint.
- [x] `LEVEL-003 [MVP]` The frontend displays the current level and progress toward the next level; the level, threshold, and Badge image are read from the backend's `membership_levels`, with the current user's gap computed from their real Fan Token balance.
- [ ] `LEVEL-004 [P1]` Level conditions support a combination of points and Agent score; acceptance: threshold rule versions are traceable, and historical upgrades can reconstruct the basis for the decision.
- [ ] `LEVEL-005 [MVP]` A level change triggers an ERC-721 identity sync; acceptance: once the database commit succeeds, an on-chain task is created asynchronously; an on-chain failure does not roll back points, but must be retryable, alertable, and reconcilable.
- [ ] `RANK-001 [P1]` Provide a global Fanora points leaderboard; acceptance: supports period, pagination, and the current user's rank lookup, without splitting by community.
- [ ] `RANK-002 [P1]` Provide an activity and contribution leaderboard; acceptance: clearly shows the statistics period and last-updated time.
- [ ] `BENEFIT-001 [P1]` Support configuring level benefits; acceptance: creators can configure exclusive content, event eligibility, or whitelist notes.
- [ ] `BENEFIT-002 [P2]` Support external applications verifying level benefits; acceptance: a third party can verify a credential but cannot read a user's private profile.

### 6.5 On-Chain Membership Identity, Commemorative Assets, and Limited Badges

#### 6.5.1 ERC-721 Membership Identity NFT

- [x] `IDENTITY-NFT-001 [MVP]` Use ERC-721 to express the core on-chain identity of an official Fanora member; acceptance: every valid identity has a unique tokenId and is queryable via the standard `ownerOf`, `balanceOf`, and `tokenURI`.
- [x] `IDENTITY-NFT-002 [MVP]` The ERC-721 membership identity must be non-transferable between ordinary users; acceptance: both `transferFrom` and the two `safeTransferFrom` variants revert, and approval operations cannot bypass the SBT constraint.
- [x] `IDENTITY-NFT-003 [MVP]` At most one valid Fanora membership identity per primary wallet; acceptance: a duplicate mint reverts, with a uniqueness check established on both the database and contract sides.
- [x] `IDENTITY-NFT-004 [MVP]` After a user pays the Gateway's current fee and is confirmed by the backend as an official member, the backend creates an identity-minting task; acceptance: the minting address must equal the primary wallet address verified at that time.
- [x] `IDENTITY-NFT-005 [MVP]` The membership identity's tokenId stays unchanged across level upgrades; acceptance: an upgrade only updates the `levelId`, level version, metadata URI, and related event — the token is never burned and reminted.
- [x] `IDENTITY-NFT-006 [MVP]` A level upgrade can only be triggered by deterministic point rules in PostgreSQL; acceptance: Agent output, frontend parameters, or a direct user call cannot change the on-chain level.
- [x] `IDENTITY-NFT-007 [MVP]` Identity metadata includes the name, membership level, level number, membership card image, join time, the fixed Fanora official issuer, a public Proof of Fandom summary, and an attribute version; it must never include an email, private key, raw social data, or other private field.
- [x] `IDENTITY-NFT-008 [MVP]` Identity minting, level updates, and metadata updates all save an on-chain transaction record; acceptance: this includes the chainId, contract address, tokenId, transaction hash, block number, confirmation status, business idempotency key, and metadata CID.
- [ ] `IDENTITY-NFT-009 [MVP]` Switching the primary wallet does not automatically migrate the identity NFT; acceptance: the interface must warn that the SBT is non-transferable, and migration or reissuance can only be handled through an audited admin recovery flow.
- [ ] `IDENTITY-NFT-010 [P1]` Support an identity pause or revocation state; acceptance: only controlled roles may handle bans, mistaken mints, or account recovery, with the reason summary and event auditable, and no historical record deleted.
- [x] `IDENTITY-NFT-011 [P2]` Support third parties reading the public membership level and identity status; acceptance: provide a stable ABI, deployment address, interface documentation, and privacy-field boundaries.

#### 6.5.2 ERC-1155 Fan Commemorative Assets

- [x] `COLLECTIBLE-001 [MVP]` Use ERC-1155 to uniformly issue concert commemorative cards, limited-edition fan NFTs, user-custom commemorative badges, and task-limited Badges.
- [x] `COLLECTIBLE-002 [MVP]` Each token type must record a `category`; acceptance: allows the four MVP enum values `CONCERT_CARD`, `CUSTOM_BADGE`, `TASK_LIMITED_BADGE`, and `FAN_LIMITED_NFT`.
- [x] `COLLECTIBLE-003 [MVP]` When creating a token type, the metadata URI, max supply, per-wallet cap, minting start/end time, and transferability must be configured; acceptance: these issuance constraints cannot be relaxed after the first mint.
- [x] `COLLECTIBLE-004 [MVP]` The contract must validate total supply on-chain; acceptance: no minting path can cause the cumulative minted amount to exceed `maxSupply`.
- [x] `COLLECTIBLE-005 [MVP]` The contract must validate the per-wallet holding or claim cap on-chain; acceptance: split requests and duplicate requests cannot bypass the limit.
- [ ] `COLLECTIBLE-006 [MVP]` A concert commemorative card is configured by a creator or operations staff with an event, session, city, date, and issuance count; acceptance: the same session can issue multiple copies of the same tokenId's commemorative card.
- [x] `COLLECTIBLE-007 [MVP]` A limited-edition fan NFT requires no admin review; acceptance: an official member can set the FAN price and total supply, and upon a successful publish, a `FAN_LIMITED_NFT` token type is created with a per-wallet purchase cap of 1.
- [ ] `COLLECTIBLE-008 [MVP]` A task-limited Badge must be tied to a task and a reward version; acceptance: only users whose task verification succeeded and who are within the claim time window may obtain it, with at most one claim per wallet per task reward version.
- [x] `COLLECTIBLE-009 [MVP]` Every backend mint must pass a unique `claimKey`; acceptance: the contract records processed `claimKey`s, a duplicate submission reverts, and a database retry never causes a duplicate mint.
- [x] `COLLECTIBLE-010 [MVP]` Badges tied to identity or task proof are non-transferable by default; concert commemorative cards are transferable only if explicitly declared so at token-type creation, and the transfer policy cannot be changed after the first mint.
- [x] `COLLECTIBLE-011 [MVP]` Metadata includes the name, description, image, category, the fixed issuer, the event or task provenance, an issuance number, the issuance cap, and public attributes; it must never include internal review notes or a user's private information.
- [x] `COLLECTIBLE-012 [MVP]` The frontend provides a unified collection page; acceptance: it separately displays the membership identity NFT, concert commemorative cards, custom commemorative badges, and task-limited Badges, with a Monad block explorer link.
- [ ] `COLLECTIBLE-013 [MVP]` Concert commemorative cards must be issued via a verified concert check-in task or an audited claim list; acceptance: every claimant has a traceable business provenance and a unique claimKey, and the frontend cannot specify an arbitrary minting address.
- [ ] `COLLECTIBLE-014 [P1]` Support ERC-1155 batch minting; acceptance: supply, wallet cap, time window, and idempotency-key checks still apply.
- [x] `COLLECTIBLE-015 [MVP]` Provide an in-app FAN Token purchase market; acceptance: upon a successful purchase, FAN is deducted from the buyer, the creator receives FAN, and the backend calls ERC-1155 mint to the buyer, with the contract validating inventory and the wallet cap.

#### 6.5.3 Limited-Edition Fan NFT Publishing and Purchase

- [x] `FAN-NFT-001 [MVP]` An official member can directly publish a custom limited-edition NFT; acceptance: the publish form includes a name, description, image, theme, FAN price, issuance count, and copyright declaration, with no admin review required.
- [x] `FAN-NFT-002 [MVP]` Publishing an NFT consumes 100 FAN; acceptance: the backend validates the balance first, and once the on-chain token type is created successfully, writes a negative FAN transaction — publishing is rejected if the balance is insufficient.
- [x] `FAN-NFT-003 [MVP]` The backend validates the publisher's identity, field lengths, image MIME type, file size, and image dimensions; acceptance: frontend validation cannot substitute for server-side validation.
- [x] `FAN-NFT-004 [MVP]` Once uploaded, the image is pinned directly to Pinata; acceptance: the metadata references `ipfs://imageCid`, and the contract stores `ipfs://metadataCid`.
- [x] `FAN-NFT-005 [MVP]` Limited-quantity rules are enforced by the contract; acceptance: `maxSupply`, `perWalletLimit = 1`, the minting window, and claimKey idempotency are all validated in the ERC-1155 contract.
- [x] `FAN-NFT-006 [MVP]` Purchases use the in-app FAN Token; acceptance: the buyer's priced FAN amount is deducted, the creator receives the same amount of FAN once the on-chain mint succeeds, and the buyer is automatically refunded on failure.
- [x] `FAN-NFT-007 [MVP]` The frontend provides an NFT plaza, a fan collection page, and an NFT detail page; acceptance: the list shows the image, price, remaining supply, creator, and a MonadVision link, and the detail page supports purchasing and minting.
- [ ] `FAN-NFT-008 [P1]` Support publishing-frequency, daily-count, and storage-quota limits; acceptance: duplicate, spam, or over-quota publishing is clearly rejected with a recorded reason.

#### 6.5.4 Pinata IPFS and NFT Data Flow

```mermaid
flowchart TB
    BACKEND["Fanora Backend"] --> DB["PostgreSQL"]
    DB --> POINTS["User Points / Growth Rules<br/>Business Source of Truth"]
    DB --> META["NFT Publish Records / Metadata Versions / Purchase Status"]
    POINTS --> ELIGIBILITY["Deterministic Eligibility Check"]
    META --> PINATA["Pinata IPFS Platform"]
    PINATA --> CID["Image CID + Metadata CID"]
    ELIGIBILITY --> TX["Idempotent On-Chain Write Task"]
    CID --> TX
    TX --> ERC721["ERC-721 Membership Identity<br/>Monad"]
    TX --> ERC1155["ERC-1155 Collectibles & Badges<br/>Monad"]
    ERC721 --> EVENTS["Contract Events / Transaction Confirmation"]
    ERC1155 --> EVENTS
    EVENTS --> DB
```

- [x] `IPFS-001 [MVP]` Use the Pinata IPFS Platform to upload and pin NFT images and metadata JSON.
- [x] `IPFS-002 [MVP]` The Pinata JWT/API Secret is stored only in the backend secrets environment; acceptance: it must never appear in a frontend environment variable, a browser request, Git, logs, the Agent context, or an API response.
- [x] `IPFS-003 [MVP]` The backend uploads the image first and obtains the image CID, then generates the metadata JSON referencing `ipfs://{imageCid}` and uploads it to obtain the metadata CID.
- [x] `IPFS-004 [MVP]` The contract URI uses `ipfs://{metadataCid}` as the canonical value; the Pinata Gateway URL is used only for HTTP display and caching, and is never written as the sole on-chain source.
- [x] `IPFS-005 [MVP]` PostgreSQL stores the file CID, metadata CID, Pinata pinId, content hash, size, MIME type, pin status, version, and creator.
- [x] `IPFS-006 [MVP]` A metadata update must produce a new CID and a new version; acceptance: the old CID is preserved in the history, so the display result at the time of any identity upgrade or content approval can be reconstructed.
- [x] `IPFS-007 [MVP]` Pinata upload, pinning, and status queries have a timeout, limited retries, and an idempotency key; acceptance: a retry never creates an untraceable duplicate metadata version.
- [x] `IPFS-008 [MVP]` Before minting, both the image and metadata must be confirmed as successfully pinned; acceptance: when Pinata fails, the on-chain task stays pending or failed — minting is never done with a temporary HTTP URL.
- [ ] `IPFS-009 [MVP]` Deleting or unpinning content that has already been minted as an NFT is a high-risk operation; acceptance: the MVP disables automatic unpinning by default, and an admin action requires double confirmation and an audit log.
- [ ] `IPFS-010 [P1]` Support a fallback public IPFS Gateway; acceptance: public metadata can still be read via the same CID when the Pinata Gateway is temporarily unavailable.

### 6.6 AI Agent Fan Profiling and ERC-1155 Drafts

- [x] `AGENT-001 [MVP]` Use LangGraph to orchestrate the fan profiling workflow; the full graph `prepare_data → calculate_scores → classify_fan → enrich_with_llm → recommend_tasks → persist_result` has been implemented, persisting the profiling run record within the graph.
- [x] `AGENT-002 [MVP]` The Agent input uses a fixed structure; acceptance: it includes the wallet, task statistics, active days, global Fan Token, on-chain summary, and risk signals, without a community dimension.
- [x] `AGENT-003 [MVP]` The Agent output uses a structured schema; acceptance: it must return the total score, activity, loyalty, influence, contribution, risk level, fan type, and explanation.
- [x] `AGENT-004 [MVP]` Support labels such as loyal, promoter, active, early supporter, and high-value contributor; acceptance: every label has a clear determination basis.
- [x] `AGENT-005 [MVP]` The score range is uniformly 0 to 100; acceptance: model output outside this range is rejected or corrected.
- [x] `AGENT-006 [MVP]` The base score is computed using deterministic rules; acceptance: the same input and rule version always produce the same base score.
- [x] `AGENT-007 [MVP]` The large model is responsible for explanation, summarization, and assisting classification; acceptance: the large model cannot directly modify points, grant permissions, or call the minting contract.
- [x] `AGENT-008 [MVP]` The Agent provides a fallback result on failure; acceptance: when the model times out or is unavailable, a rule-based score is still returned, with the fallback status recorded.
- [x] `AGENT-009 [MVP]` Save the input summary, output, rule version, prompt version, and model identifier for every analysis; acceptance: the reason for a score change can be traced.
- [x] `AGENT-010 [MVP]` Perform format and business validation on model output; acceptance: an invalid label, missing field, or anomalous score is never written into the official profile.
- [x] `AGENT-011 [P1]` Recommend tasks based on the fan profile; acceptance: the recommendation includes a reason, and only recommends tasks the user is actually eligible to participate in. Currently filters out unpublished, not-yet-started, expired, and already-participated tasks, and requires the official member to have already joined the official community.
- [x] `AGENT-012 [P1]` Generate an ERC-1155 Badge metadata draft based on an approved commemorative theme; acceptance: outputs a name, description, image prompt, and suggested attributes, without deciding the ERC-721 level or auto-publishing/writing on-chain. After creator confirmation, the original deterministic publishing endpoint is still used.
- [ ] `AGENT-013 [P1]` Identify clearly anomalous behavior and output a profile risk signal; acceptance: the risk signal is only a reference for eligibility rules — it never enters an admin Agent review backend, and never auto-bans a user.
- [ ] `AGENT-015 [P1]` Establish an Agent evaluation dataset; acceptance: includes samples of normal fans, loyal fans, promoter fans, and anomalous accounts.
- [ ] `AGENT-016 [P1]` Track the Agent's cost, latency, success rate, and fallback rate; acceptance: model calls never retry indefinitely or incur uncontrolled cost.
- [x] `AGENT-017 [P1]` Implement a content-quality-review AI workflow; acceptance: it can automatically identify low-effort padding, meaningless characters, signs of AI generation, content relevance, and compliance, and output a structured review conclusion (approve/reject/escalate to manual review) with a reason. The basic hard rules always run, and the model falls back deterministically when unavailable without faking an LLM result.

### 6.7 Data Collection and Task Verification

- [ ] `DATA-001 [MVP]` Collect in-platform task claim, submit, verify, and complete events; acceptance: an event includes the user, task, time, and source, without adding a community-partition field.
- [ ] `DATA-002 [MVP]` Collect daily activity and check-in data; acceptance: server time is authoritative — client time can never determine a reward.
- [ ] `DATA-003 [MVP]` Read Monad on-chain data via web3.py; acceptance: RPC timeouts, rate limiting, and chain reorgs have a retry or delayed-confirmation strategy.
- [ ] `DATA-004 [MVP]` On-chain verification takes effect only after a fixed confirmation count; acceptance: unconfirmed or failed transactions can never complete a task.
- [ ] `DATA-005 [MVP]` Save a verification-evidence summary; acceptance: able to explain why a task passed or failed, without storing unnecessary sensitive data.
- [ ] `DATA-006 [MVP]` The task verifier uses a unified interface; acceptance: check-in, on-chain asset, and on-chain transaction verification can each be independently replaced and tested.
- [ ] `DATA-007 [MVP]` All reward writes use an idempotency key; acceptance: network retries and duplicate messages never cause duplicate points or a duplicate mint.
- [ ] `DATA-008 [P1]` Obtain explicit user consent before connecting to an external social platform; acceptance: consent can be revoked, stopping further collection.
- [ ] `DATA-009 [P1]` External platform tokens are stored encrypted; acceptance: logs and API responses never output an access token.
- [ ] `DATA-010 [P1]` Establish a data-retention policy; acceptance: expired raw behavioral data can be cleaned up, while key audit records are retained per policy.

### 6.8 Lightweight Creator Console

- [ ] `DASH-C-001 [MVP]` Display the total number of community fans; acceptance: the counting methodology is clearly defined and matches the member table.
- [ ] `DASH-C-002 [MVP]` Display the number of tasks published, participated in, completed, and the completion rate; acceptance: viewable over the last 7 and 30 days.
- [ ] `DASH-C-003 [MVP]` Display the distribution of points, ERC-721 membership level, and ERC-1155 commemorative assets; acceptance: viewable per-level user counts, per-asset mint counts, and remaining supply.
- [ ] `DASH-C-004 [MVP]` Provide a task creation and management entry point; acceptance: creation, editing, publishing, pausing, and ending all have permission checks.
- [ ] `DASH-C-005 [MVP]` Provide a fan list; acceptance: supports filtering by level, points, and Badge.
- [ ] `DASH-C-006 [P1]` Provide an entry point to confirm ERC-1155 Badge drafts and custom NFT applications; acceptance: creators can only confirm, edit, or reject a draft — the Agent can never bypass confirmation to auto-issue.

### 6.9 Fan-Facing Frontend Pages

- [ ] `UI-001 [MVP]` The main site homepage displays the product positioning, Proof of Fandom, core features, workflow, and technical architecture.
- [ ] `UI-002 [MVP]` Global navigation provides entry points for the homepage, community, tasks, leaderboard, Dashboard, and creator console.
- [ ] `UI-003 [MVP]` The wallet-connect button displays connection status, the current network, and a truncated address.
- [ ] `UI-004 [MVP]` The user Dashboard displays the identity card, level, points, profile, upgrade progress, and recent activity.
- [ ] `UI-005 [MVP]` The task center displays available, in-progress, and completed tasks.
- [ ] `UI-006 [MVP]` A task's detail page displays its conditions, reward, timing, verification method, and current status.
- [ ] `UI-007 [MVP]` The collection page displays the current ERC-721 membership card, as well as already-obtained, claimable, and yet-to-be-unlocked ERC-1155 commemorative cards and limited Badges.
- [ ] `UI-008 [MVP]` Every async action displays loading, success, failure, and retry states.
- [ ] `UI-009 [MVP]` No-wallet-connected, wrong-network, not-logged-in, and no-permission states each have their own distinct prompt.
- [ ] `UI-010 [MVP]` Pages are responsive for desktop and mobile; acceptance: the core flow is usable at common mobile viewport widths.
- [ ] `UI-011 [P1]` The leaderboard displays points, activity, and contribution rankings.
- [ ] `UI-012 [P1]` Users can share a public Proof of Fandom identity card.
- [ ] `UI-013 [P1]` Provide a Chinese/English interface toggle.

### 6.10 System Administration and Auditing

- [ ] `ADMIN-001 [MVP]` Admins can view users and roles; acceptance: a role change requires double confirmation and records the operator.
- [ ] `ADMIN-002 [MVP]` Admins can view failed task verifications; acceptance: filterable by user, task, reason, and time.
- [ ] `ADMIN-003 [MVP]` Admins can view identity minting/upgrade, commemorative asset minting, and Pinata pinning tasks; acceptance: clearly distinguishes pending, submitted, confirming, succeeded, retryable-failed, and needs-reconciliation.
- [ ] `ADMIN-004 [MVP]` Every sensitive operation is written to an audit log; acceptance: includes the operator, action, target, time, result, and associated ID.
- [ ] `ADMIN-005 [MVP]` Private keys and external platform tokens never appear in logs; acceptance: error stacks and debug logs are equally redacted.
- [ ] `ADMIN-006 [MVP]` Support disabling a user session; acceptance: a disabled user can no longer call protected endpoints.

The MVP does not build a dedicated AI operations backend, chat assistant, complex risk-control workbench, or multi-tier admin configuration pages. Necessary admin operations are prioritized through protected simple pages, an API, or the Supabase console.

## 7. Smart Contract Requirements

The early `ProofOfFandomBadge.sol` prototype has been removed. The current architecture consists of `FanoraMembershipGateway`, `FanoraMembershipIdentity` (ERC-721), and `FanoraCollectibles` (ERC-1155); only once all items below are complete and deployed to testnet can the smart contract requirements be considered to satisfy the v1.3 PRD.

### 7.0 FanoraMembershipGateway (Configurable-Fee Membership)

- [x] `SC-PAY-001 [MVP]` `join(bytes32 paymentId)` must accept exactly `membershipFee` (1 MON by default), rejecting a zero paymentId, an incorrect amount, a duplicate paymentId, and a duplicate payment from the same wallet; only `TREASURY_MANAGER_ROLE` may adjust the subsequent fee via `setMembershipFee`.
- [x] `SC-PAY-002 [MVP]` The membership fee is held in custody by the contract, with only `TREASURY_MANAGER_ROLE` able to withdraw partially or fully to the configured treasury, emitting a `FundsWithdrawn` event.
- [x] `SC-PAY-003 [MVP]` The backend only recognizes the payment contract's `MembershipPaid` event; acceptance: a plain address transfer cannot activate membership.
- [x] `SC-PAY-004 [MVP]` The frontend calls the payment contract's `join(paymentId)` directly, without storing the treasury management private key.

### 7.1 FanoraMembershipIdentity (ERC-721 SBT)

- [x] `SC-ID-001 [MVP]` Implement the membership identity contract based on OpenZeppelin ERC-721, AccessControl, and Pausable, using the project's locked Solidity version.
- [x] `SC-ID-002 [MVP]` Define `DEFAULT_ADMIN_ROLE`, `MINTER_ROLE`, `LEVEL_MANAGER_ROLE`, `URI_MANAGER_ROLE`, and `PAUSER_ROLE`, following the principle of least privilege.
- [x] `SC-ID-003 [MVP]` Implement `mintIdentity(address account, uint256 levelId, string metadataUri, bytes32 operationId)`; acceptance: only `MINTER_ROLE` may call it, and a zero address, an empty URI, a duplicate wallet, or a duplicate operationId all revert.
- [x] `SC-ID-004 [MVP]` The contract maintains `identityTokenOf(address)` or an equivalent index; acceptance: a wallet maps to at most one valid tokenId.
- [x] `SC-ID-005 [MVP]` Implement `updateMembershipLevel(uint256 tokenId, uint256 nextLevelId, string metadataUri, bytes32 operationId)`; acceptance: only `LEVEL_MANAGER_ROLE` may call it, and the tokenId stays unchanged.
- [x] `SC-ID-006 [MVP]` A level update must reject the same level, an invalid level, an already-processed operationId, and a nonexistent token; whether a downgrade is allowed must be handled by an explicit admin method with a separate event — the normal upgrade endpoint cannot downgrade.
- [x] `SC-ID-007 [MVP]` Implement the ERC-721 SBT restriction; acceptance: apart from minting and a controlled burn/revoke, any transfer where `from != address(0)` and `to != address(0)` reverts.
- [x] `SC-ID-008 [MVP]` `approve` and `setApprovalForAll` must not create a transfer path that bypasses the SBT restriction; disabling approval entirely is an option, and tests must prove every transfer entry point is blocked.
- [x] `SC-ID-009 [MVP]` `tokenURI(tokenId)` returns the `ipfs://` URI of that identity's current metadata; only `URI_MANAGER_ROLE` or the level-update flow may update the URI.
- [x] `SC-ID-010 [MVP]` The contract stores the current `levelId` and a metadata version or URI — not the full point balance, task transaction history, email, or raw social data.
- [x] `SC-ID-011 [MVP]` Define the `IdentityMinted`, `MembershipLevelUpdated`, `IdentityMetadataUpdated`, and `IdentityRevoked` events; acceptance: events include at minimum the account, tokenId, old/new level, operationId, and the fields needed to index the metadata URI/CID.
- [x] `SC-ID-012 [MVP]` Implement a controlled `revokeIdentity` or burn; acceptance: only an admin recovery flow may call it, requiring a unique operationId and a public reason summary — it cannot be used as an ordinary level-change mechanism.
- [x] `SC-ID-013 [MVP]` Implement a pause mechanism; acceptance: while paused, minting, level updates, metadata updates, and revocation-related sensitive writes are blocked, while public reads remain available.
- [x] `SC-ID-014 [MVP]` operationId is permanently protected against replay on-chain; acceptance: the backend repeating the same business operation — even with a different nonce or higher gas — cannot execute it twice.
- [x] `SC-ID-015 [MVP]` Implement ERC-165 interface detection, correctly declaring support for ERC-721, metadata, and AccessControl.
- [x] `SC-ID-016 [MVP]` The MVP contract is deployed without a proxy; acceptance: avoids introducing an upgradeable proxy before a dedicated security audit is complete — future changes go through a new version deployment and migration plan.
- [x] `SC-ID-017 [MVP]` The contract maintains a stable set of valid levelIds; acceptance: minting and upgrades may only use a registered level, and deactivating a level only blocks future assignment without breaking historical token queries.

### 7.2 FanoraCollectibles (ERC-1155)

- [x] `SC-1155-001 [MVP]` Implement the commemorative asset contract based on OpenZeppelin ERC-1155, AccessControl, and Pausable.
- [x] `SC-1155-002 [MVP]` Define `TOKEN_TYPE_MANAGER_ROLE`, `MINTER_ROLE`, `URI_MANAGER_ROLE`, and `PAUSER_ROLE`, with the admin separated from day-to-day operations signing accounts.
- [x] `SC-1155-003 [MVP]` Define the `TokenCategory` enum: `CONCERT_CARD`, `CUSTOM_BADGE`, `TASK_LIMITED_BADGE`.
- [x] `SC-1155-004 [MVP]` Each tokenId stores the category, metadata URI, `maxSupply`, `mintedSupply`, `perWalletLimit`, `mintStart`, `mintEnd`, `transferable`, `metadataFrozen`, and `active`.
- [x] `SC-1155-005 [MVP]` Implement `createTokenType(...)`; acceptance: only `TOKEN_TYPE_MANAGER_ROLE` may call it, the tokenId is unique, the supply and time parameters are valid, and the metadata URI uses `ipfs://`.
- [x] `SC-1155-006 [MVP]` After a token type's first mint, `maxSupply`, `perWalletLimit`, or a relaxation of the non-transferable policy can never be raised; the MVP may choose to fully disallow modifying these fields.
- [x] `SC-1155-007 [MVP]` Implement `mintCollectible(address account, uint256 tokenId, uint256 amount, bytes32 claimKey)`; acceptance: only `MINTER_ROLE` may call it, validating active status, the time window, total supply, the wallet cap, and claimKey.
- [x] `SC-1155-008 [MVP]` Record `processedClaimKeys`; acceptance: the same claimKey can permanently succeed only once, preventing a backend retry from causing a duplicate mint.
- [x] `SC-1155-009 [MVP]` Record the cumulative minted amount per wallet per tokenId; acceptance: transferring out cannot be used to bypass `perWalletLimit` via re-claiming.
- [x] `SC-1155-010 [MVP]` Disallow single and batch transfers between users for a tokenId with `transferable = false`; standard ERC-1155 transfer capability is retained for a transferable tokenId.
- [x] `SC-1155-011 [MVP]` The on-chain configuration for a user-custom commemorative badge must be `CUSTOM_BADGE`, `maxSupply = 1`, `perWalletLimit = 1`, and non-transferable by default.
- [x] `SC-1155-012 [MVP]` The on-chain configuration for a task-limited Badge must be `TASK_LIMITED_BADGE`, with a per-wallet cap of 1 and a clearly configured claim time window.
- [x] `SC-1155-013 [MVP]` A concert commemorative card must be `CONCERT_CARD`; whether it's transferable is decided at creation and cannot be changed after the first mint.
- [x] `SC-1155-014 [MVP]` `uri(tokenId)` returns that type's independent `ipfs://` metadata URI, without relying on a single `{id}` base URI to carry every version.
- [x] `SC-1155-015 [MVP]` Once metadata is frozen, no role can modify the URI; acceptance: calling `freezeMetadata(tokenId)` causes any subsequent update transaction to permanently revert.
- [x] `SC-1155-016 [MVP]` Define the `TokenTypeCreated`, `CollectibleMinted`, `TokenMetadataUpdated`, `TokenMetadataFrozen`, and `TokenTypeStatusChanged` events.
- [x] `SC-1155-017 [MVP]` Implement a pause mechanism; acceptance: while paused, creating a type, minting, and transferring are blocked, while balance and URI reads remain available.
- [x] `SC-1155-018 [MVP]` Safely implement the state updates related to the ERC-1155 receiver callback; acceptance: follows checks-effects-interactions, and a malicious receiving contract cannot break through the supply cap, wallet limit, or claimKey replay protection.
- [x] `SC-1155-019 [MVP]` Implement ERC-165 interface detection, correctly declaring support for ERC-1155, the metadata URI, and AccessControl.
- [ ] `SC-1155-020 [P1]` Batch minting must validate the claimKey, supply, and wallet cap item by item; if any item fails, the entire transaction reverts with the failure reason locatable.

### 7.3 Metadata and IPFS Contract Boundary

- [x] `SC-META-001 [MVP]` The contract stores only the public metadata URI, level/category, issuance constraints, and necessary state — never image binaries, the full JSON, or a user's private data.
- [x] `SC-META-002 [MVP]` Every official URI must use `ipfs://`; acceptance: the backend rejects a `http://`, `https://` temporary address, or an empty URI before submitting a transaction.
- [x] `SC-META-003 [MVP]` An ERC-721 level upgrade can update the URI, but must produce a new IPFS CID, increment the metadata version, and emit an event.
- [x] `SC-META-004 [MVP]` Once ERC-1155 metadata is frozen it is permanently unmodifiable; an update prior to freezing must also produce a new CID and an audit record.
- [x] `SC-META-005 [MVP]` Pinata is not within the contract's trust boundary; the contract never calls the Pinata API — upload, pinning, the Gateway, and retries are all handled by the backend.

Implementation note: the membership identity image is read by the backend from `membership_levels.badge_image_url`; after it's first pinned to Pinata, the image CID, pinId, and content hash are written back into the levels table. An identity upgrade keeps the tokenId unchanged while generating a new metadata CID and incrementing the version.

### 7.4 Contract Writes and Reconciliation Flow

- [x] `CHAIN-001 [MVP]` The frontend only performs a user wallet signature, public on-chain reads, and necessary user transactions — it never stores an operations private key or a Pinata secret.
- [x] `CHAIN-002 [MVP]` The backend creates an on-chain write record only after the database transaction has completed, the eligibility rule has passed, and the metadata has been pinned.
- [x] `CHAIN-003 [MVP]` Every write record has a unique operationId/claimKey, guarded against replay on both the database and contract sides.
- [ ] `CHAIN-004 [MVP]` The backend's operations account signs the ERC-721 identity mint/upgrade or ERC-1155 asset mint transaction; different roles use different minimal-privilege accounts. The current code already splits the role configuration, but the testnet temporarily shares a single deployment wallet.
- [ ] `CHAIN-005 [MVP]` Write status supports `PENDING`, `SUBMITTED`, `CONFIRMING`, `CONFIRMED`, `FAILED`, `RETRYABLE`, and `RECONCILIATION_REQUIRED`.
- [ ] `CHAIN-006 [MVP]` The backend waits for the specified confirmation count before marking the business record as on-chain success; on a chain reorg, the confirmation status may be rolled back and reconciled again.
- [ ] `CHAIN-007 [MVP]` A failed transaction can be safely retried; acceptance: the same operationId/claimKey never causes a duplicate mint or duplicate upgrade.
- [ ] `CHAIN-008 [MVP]` The backend listens to the business events of all three contracts and reconciles them against PostgreSQL; acceptance: able to detect missed transactions, state inconsistencies, and unknown external writes.
- [x] `CHAIN-009 [MVP]` An on-chain write failure does not roll back points or a task-completion result that has already legitimately occurred; the user interface separately shows business success and NFT pending-sync status.

### 7.5 Contract Deployment and Governance

- [x] `SC-DEPLOY-001 [MVP]` All three contracts are deployed to Monad Testnet, recording the chainId, address, deployment transaction, starting block, compiler settings, and block explorer link.
- [x] `SC-DEPLOY-002 [MVP]` The ABI and addresses are synced to the frontend and backend through a single generation process; acceptance: no side manually maintains a conflicting copy.
- [ ] `SC-DEPLOY-003 [MVP]` After deployment, day-to-day minting, level management, URI management, and pause roles are granted to independent accounts, so the deployer does not hold every role long-term.
- [ ] `SC-DEPLOY-004 [P1]` `DEFAULT_ADMIN_ROLE` is transferred to a multisig or an equivalently secure wallet; acceptance: a role change requires two-person review and an on-chain record.
- [x] `SC-DEPLOY-005 [MVP]` Deployment can only proceed after security tests for permissions, SBT, supply, wallet limit, time window, idempotency, malicious receivers, pausing, and metadata freezing all pass.

## 8. Backend Modules and Interface Requirements

### 8.1 Backend Modules

- [x] `BE-BASE-001 [MVP]` Establish the FastAPI application entry point and the `/api/v1/health` health check.
- [x] `BE-BASE-002 [MVP]` Establish the LangGraph fan-scoring-and-classification example workflow.
- [x] `BE-BASE-003 [MVP]` Establish the `api`, `agents`, `adapters`, `core`, `models`, `repositories`, `schemas`, and `services` directory structure.
- [x] `BE-AUTH-001 [MVP]` Implement the authentication module, hiding the nonce, signature verification, and session-management details.
- [x] `BE-TASK-001 [MVP]` Implement the task module, unifying the creation, state-transition, submission, and verification endpoints.
- [x] `BE-POINT-001 [MVP]` Implement the points module, unifying point-ledger writes and balance calculation.
- [x] `BE-PROFILE-001 [MVP]` Implement the fan profile module, calling the internal LangGraph workflow via a single endpoint.
- [x] `BE-CHAIN-001 [MVP]` Implement the Monad blockchain adapter, centralizing reads, transactions, and event parsing.
- [ ] `BE-NFT-001 [MVP]` ERC-721 identity minting/upgrading, ERC-1155 type creation/minting, idempotency keys, and transaction status are implemented; persistent event listening and full reconciliation still need to be added.
- [ ] `BE-IPFS-001 [MVP]` Image/metadata upload, the Gateway URL, timeout, and limited retries are implemented; a dedicated pin-status query capability still needs to be added.
- [x] `BE-NFT-APPLICATION-001 [MVP]` Superseded by the direct limited-edition fan NFT publishing service: `nft_applications` is retained as the publish record; after an official member submits, the backend validates, pins to Pinata, creates the token type, and deducts the publishing fee, without running an admin-approval state machine.
- [ ] `BE-DB-001 [MVP]` Implement the database repository interface — business modules should not scatter direct database queries throughout.
- [ ] `BE-JOB-001 [P1]` Implement a background task executor; acceptance: Agent analysis and on-chain writes do not block ordinary HTTP requests.

### 8.2 HTTP Interfaces

- [x] `API-001 [MVP]` `POST /api/v1/auth/challenge`: generates a one-time signature challenge for the logging-in wallet.
- [x] `API-002 [MVP]` `POST /api/v1/auth/wallet`: verifies the wallet address, signature, and one-time challenge, and creates a unified session.
- [x] `API-003 [MVP]` `POST /api/v1/auth/logout`: logs out the current session.
- [ ] `API-WALLET-001 [MVP]` `GET /api/v1/me/wallets`: queries the current user's linked wallets and primary-wallet status.
- [ ] `API-WALLET-002 [P1]` `POST /api/v1/me/wallets/link`: verifies and links an external wallet.
- [ ] `API-WALLET-003 [P1]` `POST /api/v1/me/wallets/primary`: switches the primary wallet after high-risk confirmation.
- [x] `API-004 [MVP]` `GET /api/v1/users/me`: reads the current user's profile, roles, primary wallet, and community identity summary.
- [x] `API-005 [MVP]` `PATCH /api/v1/users/me`: updates the nickname, username, avatar, bio, language, and public scope.
- [ ] `API-006 [MVP]` `GET /api/v1/community`: returns the single Fanora official community's profile and the current user's join status, without providing a community list, search, or pagination.
- [ ] `API-007 [MVP]` `PATCH /api/v1/creator/community`: a creator updates the official community's name, description, and logo, without an endpoint to create or delete a community.
- [ ] `API-008 [MVP]` `POST /api/v1/community/join`: the current user idempotently joins the Fanora official community.
- [ ] `API-009 [MVP]` `GET /api/v1/tasks`: queries the Fanora global task list.
- [ ] `API-010 [MVP]` `POST /api/v1/creator/tasks`: a creator creates a global task draft.
- [ ] `API-011 [MVP]` `POST /api/v1/tasks/{task_id}/claim`: claim a task.
- [ ] `API-012 [MVP]` `POST /api/v1/tasks/{task_id}/submit`: submit a task result.
- [ ] `API-013 [MVP]` `GET /api/v1/tasks/{task_id}/status`: query the current user's task status.
- [ ] `API-014 [MVP]` `GET /api/v1/fan-tokens/me`: query the personal global Fan Token balance and transaction history.
- [x] `API-015 [MVP]` `GET /api/v1/profile/me`: queries the personal fan profile; reads the database behavioral summary, runs LangGraph, saves this analysis, and updates the user's fan type.
- [ ] `API-016 [MVP]` `POST /api/v1/profile/analyze`: triggers or requests an update to the personal profile.
- [ ] `API-017 [MVP]` `GET /api/v1/badges/me`: queries the current user's limited-Badge eligibility, claim status, and on-chain sync status.
- [x] `API-NFT-001 [MVP]` `GET /api/v1/nft/me`: queries the current user's ERC-721 membership identity, ERC-1155 commemorative assets, publish records, and on-chain sync status.
- [x] `API-NFT-002 [MVP]` `POST /api/v1/nft/identity/sync` and the membership card endpoints: return and sync the tokenId, current level, metadata, contract address, transaction status, and block explorer link.
- [ ] `API-NFT-003 [MVP]` `GET /api/v1/collectibles`: paginated query of public concert commemorative card and task-limited Badge types, supporting category and event filtering.
- [x] `API-NFT-004 [MVP]` `POST /api/v1/nft/creations`: an official member directly publishes a limited-edition fan NFT; the endpoint only accepts business fields and an image data URL — never a Pinata credential, an arbitrary contract address, or a minting address.
- [x] `API-NFT-005 [MVP]` `GET /api/v1/nft/creations` and `GET /api/v1/nft/creations/{creation_id}`: read the marketplace list, details, creator, interactions, supply, and mint records.
- [x] `API-NFT-006 [MVP]` `POST /api/v1/nft/creations/{creation_id}/buy|like|favorite`: completes a FAN purchase, an ERC-1155 mint, and toggling interactions. The early admin-approval endpoint has been retired.
- [ ] `API-NFT-007 [MVP]` `POST /api/v1/tasks/{task_id}/badge/claim`: idempotently creates a limited-Badge mint request for a task whose completion has already been verified; a repeated call returns the same business result.
- [ ] `API-NFT-008 [MVP]` Minting and upgrade-submission endpoints must not let the frontend specify an arbitrary recipient address, contract address, levelId, tokenId, URI, or role; these parameters must be generated by the backend from the current user, database configuration, and already-approved records.
- [ ] `API-NFT-009 [MVP]` `POST /api/v1/creator/collectibles`: a creator creates a concert commemorative card or task-limited Badge draft; metadata review, Pinata pinning, and on-chain token-type creation must all complete before publishing.
- [ ] `API-NFT-010 [MVP]` `POST /api/v1/collectibles/{collectible_id}/claim`: the current user claims a commemorative asset they're already eligible for; the backend reads eligibility from the task result or a claim list and generates the claimKey — it never accepts an arbitrary claim address from the frontend.
- [ ] `API-018 [MVP]` `GET /api/v1/creator/summary`: queries basic statistics such as the official community's fan count, task completion rate, points, membership levels, and ERC-1155 commemorative asset distribution.

The currently implemented plural `/communities` routes and paths containing `community_id` may remain temporarily as compatibility endpoints, but the MVP does not continue expanding multi-community creation, search, pagination, data isolation, or multi-admin capability.

- [x] `API-MEMBERSHIP-001 [MVP]` `GET /api/v1/membership-levels`: publicly returns enabled membership levels in order, with the Fan Token threshold, administrative identity flag, and Badge image address.
- [x] `API-MEMBERSHIP-002 [MVP]` `GET /api/v1/membership/me`: returns the current user's official membership status, the Gateway's current on-chain fee, the Monad chain ID, the payment contract address, and confirmed transactions.
- [x] `API-MEMBERSHIP-003 [MVP]` `POST /api/v1/membership/verify`: verifies the Monad transaction hash submitted by the user and atomically activates official membership.

The current NFT endpoints have landed under the unified `/api/v1/nft` prefix: `GET /nft/me`, `POST /nft/identity/sync`, `POST /nft/identity/card`, `POST /nft/identity/card/refresh`, `GET|POST /nft/creations`, `GET /nft/creations/{id}`, like/favorite, purchase, and the collectible-avatar endpoint. The early `/nft-applications` review-endpoint design has been retired and should no longer be used to describe the current implementation.
- [ ] `API-019 [MVP]` Every list endpoint supports pagination; acceptance: the request and response use a unified pagination structure.
- [ ] `API-020 [MVP]` Every error uses a unified response format; acceptance: includes an error code, a user-readable message, and a request-trace ID.

## 9. Database Requirements

The MVP can use SQLite for local development, with PostgreSQL used for integration testing and deployment environments. Table names may be adjusted, but the business meaning must be preserved.

- [x] `DB-001 [MVP]` Establish the `users` and `user_profiles` tables, storing user status, nickname, avatar, bio, public scope, and creation time separately, without hardcoding a single login method into the users table.
- [x] `DB-AUTH-001 [MVP]` Establish the `auth_identities` table, storing the login provider, provider user identifier, and the associated user, with a uniqueness constraint on provider plus user identifier.
- [x] `DB-WALLET-001 [MVP]` Establish the `wallets` table, storing the address, chain type, wallet type, provider, primary-wallet status, and the associated user, already wired into the identity service.
- [x] `DB-WALLET-002 [MVP]` Establish a global uniqueness constraint for a checksum-formatted wallet address; acceptance: the same address cannot be linked to multiple Fanora users.
- [x] `DB-002 [MVP]` Establish the `login_challenges` table, storing the wallet address, signed message, expiry, and used status.
- [x] `DB-003 [MVP]` Establish the `user_sessions` table, storing only the session-token digest, user, expiry, and revoked status.
- [x] `DB-004 [MVP]` Establish the `communities` table; the MVP enables only a single Fanora official community record, storing the name, description, logo, and public status.
- [x] `DB-005 [MVP]` Establish the `community_members` table, storing when a user joined the official community and their role, preventing duplicate member records; not used for multi-community switching.
- [ ] `DB-006 [MVP]` Establish the `tasks` table, storing task content, status, verification rule, and reward snapshot.
- [ ] `DB-007 [MVP]` Establish the `task_claims` table, storing claim, submission, verification, and reward status.
- [ ] `DB-008 [MVP]` Establish the `point_ledger` table, storing a point transaction ledger that cannot be directly modified along with idempotency keys.
- [ ] `DB-009 [MVP]` Establish the `fan_profiles` table, storing the current profile, score dimensions, labels, and version.
- [x] `DB-010 [MVP]` Establish the `fan_profile_runs` table, storing traceability information for every Agent analysis.
- [ ] `DB-011 [MVP]` Establish a generic `nft_transactions` table, storing ERC-721/ERC-1155 contract actions, operationId/claimKey, chainId, contract, tokenId, transaction hash, nonce, block, confirmation count, status, retry count, and an error summary.
- [ ] `DB-012 [MVP]` Establish the `audit_logs` table, storing permission-related and other sensitive business operations.
- [ ] `DB-013 [MVP]` Establish uniqueness constraints for login identity, wallet address, community member, task claim, and point idempotency keys.
- [x] `DB-014 [MVP]` Establish a database migration mechanism; acceptance: a new environment can be upgraded from an empty database to the current version.
- [x] `DB-LOCAL-001 [MVP]` Provide a local Docker PostgreSQL development environment, dedicated start/stop commands, and an `.env.local` database override, avoiding day-to-day integration testing depending on a remote Railway instance's latency.
- [x] `DB-LEVEL-001 [MVP]` Establish the `membership_levels` and `fan_token_rules` configuration tables, initializing forum levels, Token thresholds, and reward rules, constraining a user's level to always come from a valid configuration.
- [x] `DB-LEVEL-002 [MVP]` `membership_levels.badge_image_url` stores each level's Badge image address; the migration writes the corresponding resource path under `frontend/public/img/badges` for the 7 default levels.
- [x] `DB-MEMBERSHIP-001 [MVP]` `user_profiles` stores official membership status and join time, and `official_membership_payments` stores the unique user, unique transaction hash, wallet, recipient address, amount, block, and confirmation result.
- [x] `DB-FAN-TOKEN-001 [MVP]` Establish a singleton `fan_token_config`, storing the Fan Token name, FAN symbol, ETH diamond icon, decimal precision, and on-chain issuance status, reserving fields for a future contract address configuration.
- [x] `DB-FAN-TOKEN-002 [MVP]` The database uniformly uses Fan Token naming: `fan_token_balance`, `min_token_balance`, `max_token_balance`, `fan_token_rules`, and `token_delta`, with the migration preserving existing data.
- [x] `DB-NFT-001 [MVP]` Establish the `membership_identity_nfts` table, storing the user, primary wallet, ERC-721 tokenId, current levelId, metadata version/CID, membership card status, and on-chain sync status, with a uniqueness constraint.
- [x] `DB-NFT-002 [MVP]` Establish the `collectible_token_types` table, storing the ERC-1155 tokenId, category, provenance, supply, wallet cap, time window, transfer policy, metadata CID, frozen and active status, without adding a community namespace.
- [x] `DB-NFT-003 [MVP]` Establish the `collectible_ownerships` table, storing the user, token type, claimKey, quantity, and mint status; both claimKey and the user-holding relationship have uniqueness constraints.
- [x] `DB-NFT-004 [MVP]` Establish the `nft_applications` table as the limited-edition fan NFT publish record, storing the published content, image, story image, FAN price, supply, publish fee, Pinata/on-chain associations, and status timestamps.
- [x] `DB-NFT-005 [MVP]` Establish the `nft_metadata_versions` table, storing the owning identity/type/publish record, version, metadata JSON, image CID, metadata CID, content hash, and creator.
- [ ] `DB-IPFS-001 [MVP]` Establish the `ipfs_pins` table, storing the Pinata pinId, CID, file type, size, MIME type, pin status, retry count, last error, and last status-check time.
- [ ] `DB-NFT-006 [MVP]` State transitions for NFT applications, Pinata pinning, on-chain transactions, and event reconciliation must be written to an audit or status-history table; acceptance: every failure, retry, approval, and final on-chain result can be reconstructed.
- [ ] `DB-NFT-007 [MVP]` Migrate current database-stored Base64 raw images to dedicated object storage, storing the object key, uploader, MIME type, size, content hash, scan status, and cleanup time; a file that fails validation must never be pinned to public IPFS.
- [ ] `DB-015 [P1]` Establish an external-platform authorization and verification-evidence table; acceptance: tokens are encrypted, and authorization can be revoked.

## 10. Frontend Engineering Requirements

- [x] `FE-BASE-001 [MVP]` Reorganize the original `xhibiter-ts` template into an independent `frontend` module.
- [x] `FE-BASE-002 [MVP]` Integrate the RainbowKit, wagmi, and viem wallet foundation.
- [x] `FE-BASE-003 [MVP]` Configure the Monad and Monad Testnet networks.
- [x] `FE-BASE-004 [MVP]` The ERC-721 membership identity and ERC-1155 commemorative asset ABI, addresses, Monad Testnet, and backend endpoints have all been integrated and tested end to end.
- [x] `FE-BASE-005 [MVP]` The current template can complete a production build.
- [x] `FE-ARCH-001 [MVP]` Establish a unified Axios backend request module; acceptance: the base URL, Bearer Token, auth-failure handling, and generic error handling are centrally configured.
- [x] `FE-ARCH-002 [MVP]` Establish a unified identity session state; acceptance: after connecting a wallet via RainbowKit, the backend challenge and signature verification complete, ultimately returning a unified user and primary-wallet structure.
- [x] `FE-ARCH-003 [MVP]` Establish a unified contract configuration and ABI sync approach.
- [ ] `FE-ARCH-004 [MVP]` Gradually replace template demo data with real endpoints, disallowing indistinguishable fake data mixed into official pages.
- [x] `FE-HOME-MEMBERSHIP-001 [MVP]` The homepage's "Fan Level and Badge Growth" section reads backend database data via the unified Axios client, providing loading, failure, and retry states, without Badge mock data; the cards feature a dynamic colored outline, Coverflow, fade-in-on-load, and an auto-looping carousel that pauses on mouse interaction.
- [x] `FE-HOME-VISUAL-001 [MVP]` The homepage's popular fan tasks section reuses the template's floating icon animation, and the membership level section reuses the `Statictis` purple gradient background asset.
- [x] `FE-MEMBERSHIP-001 [MVP]` Added the `/membership/join` payment page, sending the current on-chain fee via the currently connected RainbowKit wallet, and refreshing the unified user state once the backend confirms; initiating a transaction is disallowed when the payment contract is not configured.
- [ ] `FE-ARCH-005 [MVP]` Remove or hide NFT-marketplace template pages unrelated to Fanora.
- [ ] `FE-ARCH-006 [MVP]` Default to wording an ordinary user can understand, such as "Log in / Account"; acceptance: information like the wallet address, network, and gas is placed inside an expandable Web3 settings area.
- [ ] `FE-TEST-001 [MVP]` Add key frontend tests for wallet state, task state, and Badge reads.
- [ ] `FE-TEST-002 [P1]` Add browser end-to-end tests for the MVP's main flow.
- [x] `FE-AUTH-001 [MVP]` Complete the `/login` direct-wallet-connection login page via RainbowKit, including connect, auto-sign, success redirect, and error-state feedback.
- [x] `FE-PROFILE-001 [MVP]` Complete the `/profile` user profile management page, supporting nickname, username, avatar, bio, language, public scope, primary wallet, and community identity display.
- [x] `FE-AVATAR-001 [MVP]` Integrate Boring Avatars React, generating a consistent default avatar for users who haven't uploaded one, in both the Profile page and the top-bar account entry point; a blank, invalid placeholder, or failed-to-load custom avatar must never obscure the default SVG.
- [x] `FE-HEADER-001 [MVP]` The Header wallet button is shown only when not logged in and handles navigation to the login page; once logged in, the wallet icon is hidden and the user avatar menu displays the primary wallet address, points, and fan level, with My Profile and log-out actions.
- [x] `FE-HEADER-MONAD-001 [MVP]` The Header's brand area uses a fused mark overlapping Fanora blue and Monad purple to connect both logos, expressing the project's mix with the Monad technical ecosystem, adapted for light/dark mode, hover feedback, and a compact mobile layout.
- [x] `FE-HERO-ANIMATION-001 [MVP]` The homepage hero's Fans Club title, join button, and description text use a staggered bottom-up fade-in animation, and respect the system's reduced-motion setting.
- [x] `FE-HERO-TYPEWRITER-001 [MVP]` The homepage hero's two-line English main title uses a sequential typewriter animation, with a synchronized blinking cursor, small-screen adaptation, and reduced-motion compatibility.
- [x] `FE-HERO-SOUND-001 [MVP]` The homepage Header provides a video-sound icon toggle consistent with the light/dark-mode button; muted by default to guarantee autoplay, with sound togglable on/off after user interaction and the current state displayed in sync.
- [x] `FE-HERO-CTA-001 [MVP]` The homepage's "Join Eason Fans Club" button is shown only to an anonymous user who is not logged in and has no wallet connected, does not flash during login initialization or in-progress states, and navigates uniformly to `/login` when clicked.
- [x] `FE-WALLET-EXPORT-001 [P1]` Profile provides no private-key export interaction, and uniformly directs the user to their wallet app to complete account backup or export.
- [x] `FE-NFT-001 [MVP]` `/collection` displays the single ERC-721 membership card, current level, upgrade sync status, metadata, membership card refresh, and a block explorer link.
- [x] `FE-NFT-002 [MVP]` `/collection` displays the ERC-1155 personal collection, distinguishing on-chain operation status, supply, category, and a block explorer link.
- [x] `FE-NFT-003 [MVP]` `/collections/create` provides the limited-edition fan NFT publish page; supports image preview, Markdown description, story image, FAN price, supply, copyright declaration, publish progress, and failure prompts, without admin review.
- [ ] `FE-NFT-004 [MVP]` The task pages display a limited Badge's issuance count, remaining count, claim time window, per-wallet cap, and current claim/mint status.
- [x] `FE-NFT-005 [MVP]` The frontend reads public IPFS content via the Pinata Gateway, and never holds or requests the Pinata JWT/API Secret.

## 11. Security and Privacy Requirements

- [ ] `SEC-001 [MVP]` All real secrets are stored only in the backend or a deployment environment's secrets system.
- [ ] `SEC-002 [MVP]` The frontend environment variables must never contain the OpenAI Key, operations private key, admin private key, Pinata JWT/API Secret, or database password.
- [ ] `SEC-003 [MVP]` Use a dedicated Monad Testnet test wallet — never a primary wallet holding real assets.
- [x] `SEC-004 [MVP]` The login signature must prevent replay attacks; acceptance: the challenge is one-time, time-limited, and bound to the domain, wallet address, and chain ID.
- [ ] `SEC-005 [MVP]` Every write endpoint performs authentication, role, and resource-ownership checks.
- [ ] `SEC-006 [MVP]` Enforce rate limiting on login, task submission, Agent analysis, and on-chain write endpoints.
- [ ] `SEC-007 [MVP]` User input is validated for length, type, format, and dangerous content.
- [ ] `SEC-008 [MVP]` Logs redact sensitive identity information, tokens, and keys beyond just the wallet.
- [ ] `SEC-009 [MVP]` Agent output cannot directly trigger a sensitive action; acceptance: a reward or mint must go through deterministic rules and a permission check.
- [ ] `SEC-010 [MVP]` Contract admin and operations permissions are kept separate.
- [ ] `SEC-011 [P1]` Establish a data export and deletion request flow.
- [ ] `SEC-012 [P1]` Run security-advisory checks on key dependencies, with an evaluation before upgrading — no unverified destructive forced upgrade is allowed.
- [x] `SEC-AUTH-001 [MVP]` A wallet private key or mnemonic must never enter Fanora's frontend business state, backend, database, logs, Axios, LocalStorage, or the Agent context.
- [x] `SEC-AUTH-002 [MVP]` A wallet signature must be independently recovered and verified by the backend — the wallet address passed in by the frontend can never simply be trusted.
- [ ] `SEC-AUTH-003 [P1]` Linking, unlinking, and switching the primary wallet must require re-authentication and write an audit log.
- [ ] `SEC-NFT-001 [MVP]` A user-uploaded NFT image must be validated for MIME type, extension, file signature, dimensions, and size, and checked for malicious files and inappropriate content; SVG must not be an MVP user-upload format until it has been safely sanitized.
- [ ] `SEC-NFT-002 [MVP]` Custom NFT names, descriptions, and attributes are length-limited and escaped when generating the JSON and rendering the page, preventing script injection, malicious links, and metadata pollution.
- [ ] `SEC-NFT-003 [MVP]` The frontend must never submit a final tokenId, levelId, contract address, metadata URI, or recipient address as a trusted value; the backend must generate on-chain parameters from already-approved business records and configuration.
- [ ] `SEC-NFT-004 [MVP]` The Pinata JWT and the operations signing private key use different key configurations and access permissions; leaking any single credential must never allow modifying the database, uploading content, and executing an on-chain mint all at once.
- [ ] `SEC-NFT-005 [MVP]` A contract role change, a metadata update/freeze, an identity revocation, and an IPFS unpin must all require double confirmation and be recorded in the audit log.

## 12. Non-Functional Requirements

### 12.1 Performance and Reliability

- [ ] `NFR-001 [MVP]` An ordinary read endpoint targets a response time under 500ms in local or test environments, excluding external RPC and model wait time.
- [ ] `NFR-002 [MVP]` Long-running on-chain, Pinata, and Agent operations use an async status, so the user is never left on an unresponsive page for a long time.
- [ ] `NFR-003 [MVP]` External RPC, Pinata, and model calls have a timeout, limited retries, and a failure fallback. (The model and Pinata are done; Monad RPC already has timeout and error handling, but still needs limited retries.)
- [ ] `NFR-004 [MVP]` Every key write is idempotent.
- [ ] `NFR-005 [P1]` Support a basic stress test of at least 100 concurrent read requests.
- [x] `NFR-AUTH-TIMEOUT-001 [MVP]` The frontend API client, FastAPI/Uvicorn idle-connection timeout, and PostgreSQL new-connection wait time are all uniformly set to 60 seconds, avoiding wallet login being cut off client-side prematurely during remote database latency.

### 12.2 Observability

- [x] `OBS-001 [MVP]` Every backend request carries a trace ID.
- [ ] `OBS-002 [MVP]` Log structured entries for task verification, point issuance, Agent runs, Pinata pinning, and on-chain transactions.
- [x] `OBS-003 [MVP]` Provide a backend health check and a dependency-status check.
- [ ] `OBS-004 [P1]` Establish metrics for error rate, Agent success rate, on-chain transaction failure rate, and endpoint latency. (HTTP, Agent, and model metrics already exist; on-chain transaction metrics still need to be wired into the business module.)
- [ ] `OBS-NFT-001 [MVP]` Monitor the Pinata upload/pin failure rate, NFT on-chain task backlog, transaction confirmation time, reconciliation-discrepancy count, and the number of operationId/claimKey duplicate blocks.

### 12.3 Usability and Accessibility

- [ ] `UX-001 [MVP]` An ordinary user sees only product language like login, claim, and complete by default; only the external-wallet flow shows explanations of the wallet, signature, chain switching, and on-chain confirmation.
- [ ] `UX-002 [MVP]` Key buttons are disabled while a request is in flight, preventing a duplicate submission.
- [ ] `UX-003 [MVP]` Empty-data, loading, error, and no-permission states each have a clear UI.
- [ ] `UX-004 [P1]` Key pages support keyboard operation and reasonable color contrast.

## 13. Testing and Acceptance Requirements

- [x] `TEST-BASE-001 [MVP]` The backend health-check test passes.
- [x] `TEST-BASE-002 [MVP]` The LangGraph example scoring-and-classification test passes.
- [x] `TEST-BASE-003 [MVP]` The Hardhat tests for the three official contracts pass, totaling 16 items, covering payment, withdrawal, dynamic fee, ERC-721 SBT, level upgrade, and ERC-1155 issuance constraints.
- [x] `TEST-BASE-004 [MVP]` The frontend production build passes.
- [x] `TEST-AUTH-001 [MVP]` Wallet-signature first-time creation, repeat-login restoration, and incorrect-signature tests pass.
- [ ] `TEST-AUTH-002 [MVP]` Wallet-address uniqueness, missing-primary-wallet, and duplicate-linking tests pass. (Database constraints and conflict handling are implemented; dedicated tests are still pending.)
- [ ] `TEST-001 [MVP]` Wallet nonce generation, expiry, reuse, and incorrect-signature tests pass. (Reuse and incorrect-signature are already covered; the expiry boundary is still pending.)
- [ ] `TEST-002 [MVP]` Role permission and privilege-escalation tests pass for fan, creator, operator, and admin.
- [ ] `TEST-003 [MVP]` Task state-transition and duplicate-submission tests pass.
- [ ] `TEST-004 [MVP]` Point idempotency, balance calculation, and correction-transaction tests pass.
- [ ] `TEST-005 [MVP]` Agent normal output, abnormal output, timeout, and fallback tests pass.
- [x] `TEST-006 [MVP]` ERC-721 identity duplicate-minting, every transfer entry point, approval bypass, invalid level, duplicate operationId, pause, revocation, and permission tests pass.
- [x] `TEST-007 [MVP]` ERC-1155 category, supply cap, wallet cap, time window, duplicate claimKey, single/batch transfer policy, metadata freeze, pause, and malicious-receiver tests pass.
- [ ] `TEST-008 [MVP]` Backend on-chain write success, failure, timeout, retry, chain-reorg, and event-reconciliation tests pass, proving that point success and NFT pending-sync can be recovered independently.
- [ ] `TEST-NFT-001 [MVP]` Pinata image upload, metadata upload, CID persistence, pin failure, limited retries, duplicate requests, and Gateway fallback tests pass.
- [ ] `TEST-NFT-002 [MVP]` Custom NFT application identity restrictions, file validation, state transitions, privilege-escalation-approval, re-review, and mint idempotency tests pass.
- [ ] `TEST-NFT-003 [MVP]` Complete a manual end-to-end acceptance test from RainbowKit wallet login through to the ERC-721 membership card, fan NFT publish/purchase, concert commemorative card, and task-limited Badge.
- [ ] `TEST-009 [P1]` Complete external social platform authorization-expiry and rate-limiting tests.
- [ ] `TEST-010 [P1]` Complete basic performance and security tests.
- [x] `TEST-AUTH-UI-001 [MVP]` The frontend wallet-login-specific test suite covers the RainbowKit Modal Hooks, auto-signing after connection, the `/auth/wallet` route, and the `/collection` redirect; a real private key never enters the automated tests.

## 14. Deployment Requirements

- [ ] `DEPLOY-001 [MVP]` The frontend can be deployed to Vercel or a similar platform.
- [ ] `DEPLOY-002 [MVP]` FastAPI can be deployed to a Python-capable cloud environment.
- [ ] `DEPLOY-003 [MVP]` The PostgreSQL database has a dedicated test environment.
- [x] `DEPLOY-004 [MVP]` `FanoraMembershipGateway`, `FanoraMembershipIdentity`, and `FanoraCollectibles` have been deployed to Monad Testnet.
- [x] `DEPLOY-005 [MVP]` The frontend, backend, and contracts use a consistent chainId, the three contract addresses, the starting block, and the ABI, with the release script automatically syncing environment variables and the public deployment manifest.
- [x] `DEPLOY-006 [MVP]` Configuration is injected via environment variables or a secrets system, never hardcoding database credentials, an operations private key, an admin private key, or the Pinata JWT.
- [ ] `DEPLOY-007 [MVP]` After deployment, run smoke tests for the health check, RainbowKit wallet login, membership identity mint/upgrade, Pinata metadata, fan NFT publish/purchase, task-limited Badge, and the collection page query.
- [ ] `DEPLOY-NFT-001 [MVP]` Configure a dedicated Pinata project, a minimal-privilege JWT, a dedicated Gateway domain or Gateway Token, and verify the server-side upload and public-read path.
- [ ] `DEPLOY-008 [P1]` Establish a database backup and recovery process.
- [ ] `DEPLOY-009 [P2]` Plan a Monad mainnet deployment only after a security assessment is complete.

## 15. Development Milestones

### M0: Engineering Skeleton (Completed)

- [x] `M0-001` Establish the four top-level modules `frontend`, `backend`, `contracts`, and `docs`.
- [x] `M0-002` The frontend completes the base Monad wallet and ERC-1155 read configuration.
- [x] `M0-003` The backend completes the FastAPI and LangGraph base skeleton.
- [x] `M0-004` The early ERC-1155 SBT prototype is complete and was refactored in M4 into the three official contracts: Gateway, ERC-721 identity, and ERC-1155 commemorative assets.
- [x] `M0-005` The frontend build, backend tests, and contract tests all pass.

### M1: Identity and Login

- [x] `M1-001` Complete the database and migration infrastructure, with PostgreSQL currently at version `20260720_0002`.
- [x] `M1-002` Integrate RainbowKit multi-wallet connection and Monad network configuration.
- [x] `M1-003` Complete the wallet nonce, signature verification, unified session, and frontend auto-redirect.
- [x] `M1-004` Complete the data models for user, user profile, role, login identity, wallet, primary wallet, challenge, and session.
- [x] `M1-005` Complete the frontend's direct wallet-connection login, the Profile account display, and disconnecting the wallet on logout.

### M2: Official Community, Tasks, and Points

- [x] `M2-001` Fix a single Fanora official community record, complete basic profile maintenance and idempotent user joining, without developing community creation, listing, or switching.
- [x] `M2-002` Complete the check-in task and in-platform tasks.
- [ ] `M2-003` Complete on-chain asset or transaction verification tasks.
- [x] `M2-004` Complete the point ledger, level calculation, and task-status tracking.

### M3: AI Fan Profiling

- [ ] `M3-001` Complete Agent input data aggregation.
- [x] `M3-002` Complete multi-dimensional scoring, fan classification, and structured output.
- [x] `M3-003` Integrate the OpenAI Platform API, implementing timeout handling and rule-based fallback.
- [x] `M3-004` Complete profile versioning, run records, and Dashboard display.

### M4: Proof of Fandom On-Chain

- [x] `M4-001` Complete the ERC-721 `FanoraMembershipIdentity`, covering unique identity, SBT, level updates, metadata versioning, operationId, and permission tests.
- [x] `M4-002` Complete the ERC-1155 `FanoraCollectibles`, covering the three asset categories, supply/wallet/time limits, claimKey, transfer policy, and metadata-freeze tests.
- [x] `M4-003` Complete the Pinata adapter, the metadata versions table, direct limited-edition fan NFT publishing, and the image/JSON pinning flow.
- [x] `M4-004` Deploy the three contracts to Monad Testnet, and complete the ABI, address, role, and starting-block sync.
- [ ] `M4-005` Backend identity minting/upgrading, membership card, fan NFT token type and purchase/minting, and transaction status are complete; background failure retry and persistent event reconciliation still need to be completed.
- [ ] `M4-006` The frontend membership card, personal collection, fan NFT plaza, publish, detail, and purchase flows are complete; the task-limited Badge status still needs to be completed.

### M5: Lightweight Creator Console and Demo

- [ ] `M5-001` Complete the creator's basic statistics page and fan-list filtering.
- [ ] `M5-002` Complete the global leaderboard, official community basic statistics, ERC-1155 draft confirmation, and the fan NFT governance page.
- [ ] `M5-003` Complete MVP end-to-end testing and demo data.
- [ ] `M5-004` Complete the README, system architecture diagram, API documentation, and pitch demo materials.

## 16. MVP Completion Definition

Fanora's MVP is considered complete only once every item below has been signed off:

- [x] `DOD-001` A user can connect an existing wallet via RainbowKit and sign in, with every activated account holding a unique primary wallet; Fanora never generates an embedded wallet or touches a user's private key.
- [ ] `DOD-002` The system uses the single Fanora official community, and a creator can maintain its basic profile and publish at least one automatically verifiable global task.
- [x] `DOD-003` A fan can claim, submit, and complete a task of a supported type, and a duplicate request never issues a duplicate reward.
- [x] `DOD-004` A user can view an accurate point-transaction history, current level, and upgrade progress.
- [x] `DOD-005` The LangGraph Agent can generate a structured fan profile, falling back to a rule-based result when the model fails.
- [x] `DOD-006` An official member can obtain a unique, non-transferable ERC-721 membership identity on Monad Testnet, and after a points-based upgrade, the same tokenId keeps its level and metadata updated.
- [ ] `DOD-007` A creator can issue a concert commemorative card, a task can distribute a limited Badge, and an official member can submit and complete a custom NFT commemorative badge application.
- [ ] `DOD-008` Images and metadata are pinned to Pinata by the backend, the contract uses `ipfs://CID`, and a user can view both categories of on-chain assets along with the corresponding block explorer records in the frontend.
- [ ] `DOD-009` A creator can view Fanora's global basic data, task completion status, fan list, and the fan NFT governance queue.
- [ ] `DOD-010` Key permission checks, upload safety, Pinata, operationId/claimKey idempotency, transaction reconciliation, and all three contract test suites all pass.
- [x] `DOD-011` The project can complete local startup, contract release, three-way configuration sync, and a testnet demo by following the development documentation.

## 17. Not Yet Included in the MVP

The following content is out of scope for the first version's acceptance, to avoid over-expanding the project:

- Multi-community creation, community list search, pagination, and community switching.
- Splitting the Fan Token, tasks, levels, Badge configuration, or leaderboard per community.
- Configuring multiple admins for one community, or a fine-grained community permission system.
- Multi-chain deployment and cross-chain identity aggregation.
- DAO governance, a protocol token, and issuing a real airdrop.
- Full integration with every platform such as X, Discord, Telegram, and GitHub.
- A complex architecture using multiple autonomous Agents calling each other.
- An AI operations report, a creator chat assistant, and a complex admin workbench.
- Writing the complete fan profile, raw social data, and frequently changing points entirely on-chain.
- Deploying directly to mainnet or managing real assets without a security assessment.
- An NFT secondary market, auctions, royalty splitting, and cross-platform trading aggregation.

## 18. Reference Résumé Project Description

> Designed and implemented Fanora Protocol, an AI-Agent-driven Web3 fan identity and interaction protocol; built the fan profiling, identity scoring, and task recommendation workflow on LangGraph + FastAPI; used a non-transferable ERC-721 to express a unique membership identity that upgrades with points, and ERC-1155 to issue concert commemorative cards, custom commemorative badges, and task-limited Badges; and completed the metadata, on-chain verification, task incentive, and identity growth loop via Pinata IPFS, viem/web3.py, and Monad.
