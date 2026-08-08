# Fanora Protocol Technical Architecture Document

> Document version: v1.6\
> Last updated: 2026-07-23\
> Requirements baseline: [PRODUCT_REQUIREMENTS.md](./PRODUCT_REQUIREMENTS.md)\
> MVP network: Monad Testnet

## 1. Architectural Conclusion

Fanora adopts a hybrid architecture of "off-chain business facts + on-chain public credentials":

```text
Login & Primary Wallet
  → Task Verification
  → PostgreSQL Points & Levels
  → LangGraph Fan Profile
  → Pinata IPFS metadata
  → Monad ERC-721 Membership Identity / ERC-1155 Commemorative Assets
```

The core boundaries are as follows:

- PostgreSQL is the source of truth for users, tasks, FAN spendable balance and lifetime accumulation, levels, the NFT marketplace, and on-chain task status.
- ERC-721 stores the unique, non-transferable membership identity and the current public level; the tokenId stays unchanged across upgrades.
- ERC-1155 stores concert commemorative cards, limited-edition fan NFTs, custom commemorative badges, and task-limited Badges.
- Pinata stores the membership card, fan NFT images, and metadata; the contract stores `ipfs://CID`.
- LangGraph is responsible for analysis, explanation, recommendation, and metadata drafts — it does not modify points, and does not decide publishing eligibility or ERC-721 level.
- The identity sync, membership card, publishing, and purchase flows currently triggered by users wait for on-chain confirmation within the HTTP request; reliable background retries, persistent event listening, and full reconciliation are not yet implemented.
- The early `ProofOfFandomBadge.sol` prototype has been removed; the official architecture uses a payment Gateway, an ERC-721 identity contract, and an ERC-1155 commemorative asset contract.

## 2. Overall System Architecture

```mermaid
flowchart TB
    USER["Fan / Creator / Admin"]

    subgraph FRONTEND["Next.js Frontend"]
        WEB["Pages & Business Interaction"]
        WALLET["RainbowKit / wagmi / viem"]
    end

    subgraph BACKEND["Fanora Backend"]
        API["FastAPI Routes"]
        AUTH["Identity & Session"]
        TASK["Tasks & Points"]
        PROFILE["LangGraph Fan Profile"]
        NFT["Membership Card & Fan NFT Marketplace"]
        CHAIN["Monad Adapter"]
        IPFS["Pinata Adapter"]
        WORKER["To be completed: retries / event reconciliation"]
    end

    subgraph DATA["Data"]
        DB["PostgreSQL<br/>Business Source of Truth"]
        MEDIA["Validated Uploaded Content"]
    end

    subgraph EXTERNAL["External Services"]
        WALLETS["MetaMask / WalletConnect / External Wallets"]
        OPENAI["OpenAI Platform API"]
        PINATA["Pinata IPFS Platform"]
        RPC["Monad RPC"]
    end

    subgraph MONAD["Monad Testnet"]
        ERC721["FanoraMembershipIdentity<br/>ERC-721 SBT"]
        ERC1155["FanoraCollectibles<br/>ERC-1155"]
    end

    USER --> WEB
    WEB --> WALLET
    WALLET --> WALLETS
    WEB --> API
    API --> AUTH
    API --> TASK
    API --> PROFILE
    API --> NFT
    AUTH --> DB
    TASK --> DB
    PROFILE --> DB
    PROFILE --> OPENAI
    NFT --> DB
    NFT --> MEDIA
    NFT --> IPFS
    IPFS --> PINATA
    NFT --> CHAIN
    CHAIN --> RPC
    RPC --> ERC721
    RPC --> ERC1155
    ERC721 --> WORKER
    ERC1155 --> WORKER
    WORKER --> DB
```

## 3. Project Modules and Responsibilities

| Module | Current Technology | Primary Responsibility |
| --- | --- | --- |
| `frontend` | Next.js 15, React 19, RainbowKit, wagmi, viem | Login, profile, official community, tasks, membership card, personal collection, and fan NFT marketplace |
| `backend` | FastAPI, SQLModel, Alembic, LangGraph, web3.py | Authentication, tasks, FAN, lifetime level, Agent, Pinata, membership card, NFT publish/purchase, and on-chain orchestration |
| `contracts` | Solidity, Hardhat, OpenZeppelin | ERC-721 membership identity and ERC-1155 commemorative assets |
| `docs` | Markdown | Product requirements, architecture, roadmap, development notes, and historical evidence |

Modules maintain independent dependencies and deployment lifecycles. The frontend does not import backend or Hardhat dependencies, the backend does not directly depend on frontend state, and the contracts have no knowledge of the database or the Pinata API.

## 4. Domain Boundaries

### 4.1 Identity and Wallet

- Users connect an existing external wallet via RainbowKit, and complete server-side authentication via a one-time challenge and wallet signature.
- Business modules only read the unified `user_id` and `primary_wallet` — they do not care about the specific login provider.
- The Fanora backend never generates, stores, or logs a user's wallet private key.
- Switching the primary wallet is a high-risk operation; the non-transferable identity NFT does not automatically migrate.

### 4.2 Single Official Community

- Fanora's MVP enables only one fixed official community record.
- The frontend displays the official community directly, without a community list, search, pagination, creation, deletion, or switching entry point.
- The `communities` and `community_members` tables continue to be used, but only store the official community's profile and users' join relationships.
- Tasks, Fan Token, levels, membership identity, and commemorative assets use a global platform configuration, without per-community accounts or namespaces.
- Creators only maintain the official community's profile and global content — no multi-community ownership or multi-admin permission system is designed.

### 4.3 Official Membership, Points, and Levels

- New users default to pending-membership status.
- The backend activates official membership after verifying the sender, recipient, amount, chainId, transaction status, and confirmation count of the 1 MON transaction.
- Fan Token is an in-app point with 0 decimal precision — it is not an ERC-20.
- Points are generated via append-only transactions, and level is calculated from versioned threshold rules in PostgreSQL.
- Point changes can asynchronously trigger an ERC-721 identity upgrade, but an on-chain failure does not roll back valid points.

### 4.4 Tasks and Rewards

- Task claiming, submission, verification, points, and NFT rewards each record their own status.
- Server-side verification is the basis for rewards — a frontend-submitted result cannot be directly treated as completion.
- A unique business idempotency key is used per user, task, and reward version.
- A task can simultaneously reward Fan Token and one limited-edition ERC-1155 Badge.

### 4.5 NFTs and Metadata

- ERC-721 membership identity: at most one token per valid primary wallet; upgrades update the levelId and metadata of the same token.
- ERC-1155 commemorative assets: categories are concert commemorative cards, limited-edition fan NFTs, custom commemorative badges, or task-limited Badges.
- Limited-edition fan NFTs are published directly by official members; the image and metadata are pinned to Pinata after a successful publish.
- The image CID is generated first, then the metadata JSON references `ipfs://imageCid` and is uploaded to obtain the metadata CID.
- The contract only stores the URI, level/category, and necessary constraints — it does not store image binaries, complete points, or private data.

### 4.6 AI Agent

LangGraph's high-level interface is "generate fan profile and recommendations," with structured input and output required.

Allowed:

- Aggregating tasks, points, active days, and public on-chain summaries.
- Generating scores, fan type, explanation, and recommended tasks.
- Generating metadata drafts for approved ERC-1155 commemorative themes.

Prohibited:

- Modifying points, levels, roles, or task status.
- Deciding fan NFT publishing eligibility, price, supply, or fund settlement.
- Deciding ERC-721 membership level.
- Holding a Pinata JWT, operations private key, or admin private key.
- Directly submitting on-chain transactions or handling transaction retries.

## 5. Frontend Architecture

### 5.1 Current Responsibilities

- The main site, login, Profile, official community display and joining, and the official membership page.
- A unified Axios API client and user session state.
- RainbowKit multi-wallet connection, signing, and chain-switching entry points.
- Public Monad reads, transaction status, and block explorer links.
- Wallet private keys, mnemonics, and account backups are managed solely by the user's chosen wallet app.

### 5.2 Pages Already Implemented

- `/profile`: profile, wallet, FAN, level, and community identity.
- `/collection`: ERC-721 membership card, on-chain sync, membership card generation/refresh, and ERC-1155 personal collection.
- `/collections`: fan NFT plaza, theme filtering, likes, and favorites.
- `/collections/create`: official members publish limited-edition NFTs.
- `/item/[id]`: NFT details, story image, minting records, and FAN purchase.
- `/collection/[id]`: creator collection page.

### 5.3 Frontend Is Not Responsible For

- Computing trusted points or levels.
- Verifying the final result of a task.
- Storing the OpenAI Key, Pinata JWT, operations private key, or database credentials.
- Allowing users to specify a trusted tokenId, levelId, contract address, metadata URI, or arbitrary minting address.
- Directly calling write methods that require a contract operations role.

## 6. Backend Architecture

The backend continues to use a modular monolith. HTTP, business rules, database, Agent, IPFS, and the on-chain adapter are connected through small interfaces; the MVP does not split into microservices.

```mermaid
flowchart LR
    ROUTES["Routes"] --> SERVICES["Domain Services"]
    SERVICES --> REPOS["Repository Interfaces"]
    SERVICES --> AGENT_IF["Fan Profile Interface"]
    SERVICES --> PINATA_IF["IPFS Interface"]
    SERVICES --> CHAIN_IF["Blockchain Interface"]
    SERVICES --> VERIFY_IF["Task Verifier Interface"]

    REPOS --> POSTGRES["PostgreSQL Adapter"]
    AGENT_IF --> GRAPH["LangGraph"]
    PINATA_IF --> PINATA["Pinata Adapter"]
    CHAIN_IF --> MONAD["web3.py Monad Adapter"]
    VERIFY_IF --> INTERNAL["Internal Behavior Verifier"]
    VERIFY_IF --> ONCHAIN["On-Chain Verifier"]
```

Recommended domain services:

- `IdentityService`: unified user, login identity, wallet, and session.
- `MembershipService`: 1 MON official membership and membership status.
- `TaskService`: task status, claiming, submission, and verification.
- `PointService`: point transactions, balance, and level calculation.
- `FanProfileService`: LangGraph high-level interface and run records.
- `NftService`: membership identity, membership card, limited-edition fan NFT publish, purchase, favorites, and avatar setting.
- `MetadataService`: images, JSON, CID, and versioning.
- `NftOrchestrator`: creates the on-chain operationId/claimKey after eligibility determination.
- `BlockchainAdapter`: transaction construction, submission, receipts, and event parsing.
- `ReconciliationWorker`: confirmation count, chain reorgs, and database/on-chain reconciliation.

## 7. Data Architecture

### 7.1 Data Ownership

| Data | Source of Truth | Notes |
| --- | --- | --- |
| Users, wallets, sessions, official community | PostgreSQL | Strongly consistent business relationships and permissions; the community is fixed to a single record |
| Tasks, claims, verification, point transactions | PostgreSQL | High-frequency writes, idempotency, and auditing |
| Current points and level | PostgreSQL | The complete transaction history is not written on-chain |
| Agent input summary, output, version | PostgreSQL | Traceable and recomputable |
| Fan NFT raw image data URL | PostgreSQL `nft_applications.image_data` | The current prototype retains publish records this way; production should migrate to object storage to reduce database load |
| Post-publish images and metadata | Pinata IPFS | Pinned after validation passes, using CID content-addressing with public read access |
| ERC-721 identity status | Monad | Publicly verifies the unique identity and current level |
| ERC-1155 types, balances, and events | Monad | Publicly verifies commemorative assets and issuance constraints |
| Transaction submission, confirmation, and reconciliation status | PostgreSQL | Supports failure retry and recovery |

### 7.2 Core Tables That Currently Exist

- `users`, `user_profiles`
- `auth_identities`, `wallets`
- `login_challenges`, `user_sessions`
- `communities`, `community_members` (MVP has only a single official community and its membership relationships)
- `membership_levels`, `fan_token_rules`, `fan_token_config`
- `official_membership_payments`
- `fan_profile_runs`

### 7.3 Planned New Tables

- `tasks`, `task_claims`, `point_ledger` (global data, without community partitioning)
- `fan_profiles`
- `membership_identity_nfts`
- `nft_token_types`, `nft_claims`
- `nft_applications`, `nft_metadata_versions`
- `ipfs_pins`, controlled application file records
- `nft_transactions`, status history, and `audit_logs`

### 7.4 Consistency Principles

- The database transaction records the valid business result first, then asynchronously creates the on-chain operation.
- Each identity mint/upgrade uses a unique operationId, and each ERC-1155 claim uses a unique claimKey.
- Both the database unique constraint and the contract's replay protection exist simultaneously — neither side alone is sufficient.
- An on-chain confirmation failure does not delete a task completion or point transaction — it only updates the NFT sync status.
- The Worker repairs missed records or state inconsistencies via contract events and transaction receipts.

## 8. Smart Contract Architecture

### 8.1 FanoraMembershipIdentity

Target standard: ERC-721 + metadata + AccessControl + Pausable, with the membership identity as an SBT.

Responsibilities:

- At most one valid identity token per primary wallet.
- Records the tokenId, current levelId, metadata URI, and necessary version.
- Creates identity via `mintIdentity`, and updates the same token via `updateMembershipLevel`.
- Blocks ordinary transfers and approval bypass.
- Uses operationId to prevent duplicate minting or upgrading.
- Emits events for identity minting, level changes, metadata updates, and revocation.

Does not store:

- Real-time Fan Token balance or the full point transaction history.
- Task details, email, raw social data, or raw Agent output.

### 8.2 FanoraCollectibles

Target standard: ERC-1155 + AccessControl + Pausable.

Each tokenId is configured with:

- `category`
- `metadataUri`
- `maxSupply` and cumulative `mintedSupply`
- `perWalletLimit`
- `mintStart`, `mintEnd`
- `transferable`
- `metadataFrozen`, `active`

The contract must validate supply, cumulative per-wallet claims, the time window, and claimKey on-chain. Custom badges default to a supply of 1 and are non-transferable; task-limited Badges are capped at 1 per wallet; the transfer policy for concert commemorative cards is fixed at creation time.

### 8.3 Prototype Migration

`ProofOfFandomBadge` has been removed. The official contracts split funds, membership identity, and commemorative asset responsibilities; the old Badge address, ABI, and read hooks are no longer used.

## 9. Core Business Flows

### 9.1 Official Membership and ERC-721 Identity

```mermaid
sequenceDiagram
    participant U as User
    participant F as Next.js
    participant B as FastAPI
    participant D as PostgreSQL
    participant P as Pinata
    participant C as ERC-721

    U->>F: Submit 1 MON transaction hash
    F->>B: Request official membership verification
    B->>B: Verify sender, recipient, amount, chainId, and confirmation count
    B->>D: Activate official membership and create identity operationId
    B->>P: Pin membership card image and metadata
    P-->>B: Return image CID and metadata CID
    B->>C: mintIdentity(primaryWallet, levelId, uri, operationId)
    C-->>B: IdentityMinted
    B->>D: Save tokenId, transaction, and confirmation status
```

### 9.2 Tasks, Points, and Identity Upgrade

```mermaid
sequenceDiagram
    participant U as Fan
    participant B as FastAPI
    participant V as Verifier
    participant D as PostgreSQL
    participant A as LangGraph
    participant P as Pinata
    participant C as ERC-721

    U->>B: Submit task result
    B->>V: Server-side verification
    V-->>B: Verification evidence and result
    B->>D: Idempotently write task completion and point transaction
    D-->>B: Return new balance and level
    B->>A: Update fan profile
    A-->>B: Score, tag, explanation, and recommendation
    alt Level changed
        B->>P: Pin new-level metadata
        B->>C: updateMembershipLevel(tokenId, levelId, uri, operationId)
        B->>D: Update on-chain sync status
    end
```

### 9.3 Limited-Edition Fan NFT Publish and Purchase

```mermaid
sequenceDiagram
    participant U as User
    participant B as FastAPI
    participant P as Pinata
    participant D as PostgreSQL
    participant C as ERC-1155

    U->>B: Publish NFT image, pricing, and supply
    B->>D: Validate official membership and the 100 FAN publishing fee
    B->>P: Upload image and metadata
    P-->>B: Return CID
    B->>C: createTokenType(FAN_LIMITED_NFT, maxSupply)
    B->>D: Deduct 100 FAN and list for publishing
    U->>B: Purchase NFT
    B->>D: Deduct FAN from buyer
    B->>C: mintCollectible(buyer, tokenId, 1, claimKey)
    C-->>B: CollectibleMinted
    B->>D: Credit FAN to the creator, update inventory
```

### 9.4 Concert Commemorative Cards and Task-Limited Badges

- The creator first creates the asset draft, issuance constraints, and claiming criteria.
- The backend reviews the metadata and pins it to Pinata, then creates the ERC-1155 token type.
- Concert commemorative cards are issued via a verified check-in task or an audited claim list.
- A task-limited Badge only creates a claimKey when the task is completed and the claim time window is still valid.
- The frontend cannot submit an arbitrary minting address — the backend always uses the current user's verified primary wallet.

## 10. Deployment Architecture

Recommended MVP combination:

```text
Vercel
  └─ Next.js Frontend

Railway / Render / Fly.io / Cloud Run
  ├─ FastAPI
  ├─ LangGraph
  └─ Worker / Reconciliation

PostgreSQL / Supabase
  └─ Business database and current prototype image records

Object Storage (production target)
  └─ Uploaded original images, quotas, and cleanup

Pinata
  └─ Validated membership cards, NFT images, and metadata

Monad Testnet
  ├─ FanoraMembershipGateway
  ├─ FanoraMembershipIdentity
  └─ FanoraCollectibles
```

Vercel Functions can be used for short requests, but are not suitable for on-chain writes or persistent event listening that need to continue running after the HTTP response. On-chain transactions, Pinata retries, and event reconciliation should run in a Python environment that supports a persistent process or a reliable task queue.

## 11. Configuration Boundaries

### 11.1 Currently Existing Public Frontend Configuration

- `NEXT_PUBLIC_API_URL`
- `NEXT_PUBLIC_WALLETCONNECT_PROJECT_ID`
- `NEXT_PUBLIC_MONAD_TESTNET_RPC_URL`

The Gateway, ERC-721, and ERC-1155 addresses are currently exposed as public frontend variables. Public variables may only contain publicly disclosable on-chain configuration — never any secret.

### 11.2 Currently Existing Server-Side Configuration

- `DATABASE_URL`
- `MONAD_RPC_URL`, `MONAD_CHAIN_ID`
- Official membership Gateway, dynamic fee fallback value, fund address, and confirmation count
- ERC-721, ERC-1155 addresses, event starting blocks, and minimal-privilege operations signing configuration
- Pinata JWT, upload address, Gateway address, timeout, and retry configuration
- `OPENAI_API_KEY`, model, and timeout configuration
- The historical prototype variables `BADGE_CONTRACT_ADDRESS` and `OPERATOR_PRIVATE_KEY` have been retired.

### 11.3 Configuration Still Pending Production Hardening

- Splitting the shared testnet deployment wallet into separate operations accounts or a secure signing service.
- Configuring the production Pinata JWT, object storage, upload quotas, and file cleanup policy.
- Configuring the background task queue, event polling interval, chain-reorg confirmation, and alert channels.

The Pinata JWT, operations private key, admin private key, database credentials, and OpenAI Key may only exist in the server-side secrets environment.

## 12. Security and Reliability

- The login challenge is one-time, time-limited, and bound to the domain, wallet address, and chainId.
- For wallet login, the backend recovers the signing address from the signature, and validates the challenge content, expiry, and one-time-use status.
- FAN, tasks, membership level, NFT publishing constraints, and on-chain parameters are all determined server-side.
- User-uploaded images are validated for MIME type, file signature, size, dimensions, and content; the MVP does not accept unsanitized SVG.
- A file must pass MIME, signature, size, and dimension validation before it can enter public IPFS.
- The Pinata JWT and on-chain operations signing permissions are kept separate.
- The contract splits admin, minter, level manager, type manager, URI manager, and pause permissions by role.
- operationId/claimKey are protected against replay on both the database and contract sides.
- On-chain tasks store submitted, confirmed, failed, retryable, and needs-reconciliation states.
- A metadata update produces a new CID; old CIDs and versions are retained.
- Frozen ERC-1155 metadata can no longer be updated, and already-minted content is not automatically unpinned by default.

## 13. Current Implementation Status

### 13.1 Already in Place

- RainbowKit multi-wallet connection, wallet signature challenge, unified session, and membership payment confirmation.
- Official community creation, Markdown, multi-image, comment replies, tasks, check-in calendar, and the Fan Token idempotent reward loop.
- Dynamic-fee Gateway, admin withdrawal and fee changes, payment event verification, and official membership activation.
- ERC-721 SBT membership identity, level metadata versioning, Pinata pinning, and user-initiated level sync.
- ERC-1155 commemorative asset contract, limited-edition fan NFT publish/purchase, likes/favorites, creator collections, and a unified collection page.
- Monad/Pinata adapters, on-chain operations, and NFT data models, along with the corresponding FastAPI endpoints.
- LangGraph deterministic scoring, structured profiling, LLM fallback, and persisted analysis records.
- Deployment of the three contracts to Monad Testnet, 19 contract tests, ABI export, and automatic frontend/backend configuration sync.

### 13.2 Still To Be Completed

- External wallet linking, primary wallet switching, and SBT identity recovery/migration management.
- A reliable background task executor, automatic retry on failure, chain-reorg handling, persistent event listening, and full reconciliation.
- Claiming eligibility, type management, and the frontend closed loop for task-limited Badges and concert commemorative cards.
- Pinata pin status queries, dedicated object storage, malicious content detection, quotas, and cleanup policy.
- Fan NFT editing/delisting, refunds or failure compensation, full transaction auditing, and admin operations pages.
- Splitting the shared testnet operations wallet into minimal-privilege accounts, and migrating `DEFAULT_ADMIN_ROLE` to a multisig.

## 14. Non-Goals

The MVP does not implement:

- Multi-community creation, search, switching, or independent configuration.
- Splitting points, tasks, levels, Badges, or admin permissions per community.
- Multi-chain or cross-chain identity aggregation.
- Writing the complete points ledger, task history, or fan profile on-chain.
- An NFT secondary market, auctions, royalties, or cross-platform trading aggregation.
- A DAO, protocol token, or a real airdrop.
- A multi-Agent management platform or automatic AI approval.
- A Monad mainnet deployment without a security assessment.
