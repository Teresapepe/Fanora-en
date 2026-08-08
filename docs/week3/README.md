# Fanora Week 3 — Initial Delivery

> Updated: 2026-07-23
> Project stage: a runnable, demoable MVP that can still be integrated further
> Repo: [github.com/ouminghai/Fanora](https://github.com/ouminghai/Fanora)

## 1. This Week's Delivery Goal

At this stage we're not trying to finish every product capability at once — the focus is letting the team see and try Fanora's core flow:

```text
Connect a wallet and sign in
  → pay the on-chain membership fee to become a formal member
  → participate in the community, complete quests, and earn FAN
  → view or sync the ERC-721 membership identity
  → publish a limited-edition fan NFT
  → buy it with FAN and receive the ERC-1155 collectible
```

The current repo already includes a runnable website, FastAPI, Monad contracts, deployment addresses, tests, a README, and a demo guide.

## 2. What's Been Completed So Far

### 2.1 Runnable Website / DApp

- The Fanora homepage and the Proof of Fandom product introduction.
- RainbowKit wallet connection and wallet-signature login.
- User profile, primary wallet, FAN balance, lifetime FAN, and membership tier display.
- Fanora's single official community, with Markdown creation, multiple images, replies, likes, and favorites.
- Daily check-in, quest claiming, auto-verification, idempotent FAN rewards, and a points ledger.
- Monad Testnet dynamic membership-fee payment with backend transaction verification.
- ERC-721 SBT membership-identity syncing, and membership-certificate generation/refresh.
- A personal ERC-1155 collectibles page, with avatar selection from owned collectibles.
- The fan NFT marketplace, with category filters, creator collections, details, likes, and favorites.
- Formal members publishing limited-edition NFTs, with images and metadata uploaded to Pinata.
- Buying NFTs with in-app FAN, minting an ERC-1155 to the buyer on Monad Testnet.
- The FEAR and DREAMS dedicated quest: AI reviews a live-event memory, and on approval grants 500 FAN and orchestrates ERC-1155 memorial-ticket minting.

Key pages:

| Page | URL | Purpose |
| --- | --- | --- |
| Home | `http://localhost:3000` | Product entry point, quests, and membership-tier display |
| Login | `http://localhost:3000/login` | RainbowKit wallet connection and signature login |
| Profile | `http://localhost:3000/profile` | User info, wallet, FAN, and tier |
| Formal membership | `http://localhost:3000/membership/join` | Pay the Gateway's current on-chain membership fee |
| Official community | `http://localhost:3000/community` | Check-in, community status, and content entry point |
| Quest hub | `http://localhost:3000/community/tasks` | Claim and complete fan quests |
| FEAR and DREAMS | `http://localhost:3000/community/tasks/fear-and-dreams` | Submit a live-event memory, and check AI review and memorial-ticket status |
| Creation community | `http://localhost:3000/community/creations` | Markdown, multiple images, comments, and interaction |
| My Collection | `http://localhost:3000/collection` | Membership certificate, on-chain identity, and collectibles |
| NFT marketplace | `http://localhost:3000/collections` | Browse, filter, and like fan NFTs |
| Publish NFT | `http://localhost:3000/collections/create` | Formal members publish limited-edition NFTs |

### 2.2 Backend and Agent

- A unified FastAPI API with auth, rate limiting, logging, config, and health checks.
- PostgreSQL/SQLModel/Alembic models for users, wallets, community, quests, FAN, membership, NFTs, and on-chain operations.
- One-time-use challenges, signature recovery, session creation, and logout.
- Separation of available FAN balance from the lifetime total; spending never lowers a tier already earned.
- The complete LangGraph fan-profile workflow: database data preparation, structured scoring, classification, LLM enhancement, quest recommendation, and result persistence.
- LangGraph Quest content review: tags, effective length, anti-spam, relevance, compliance, structured conclusions, and review records.
- The LangGraph limited-edition fan NFT draft: metadata, image prompt, suggested attributes, and optional Base64 image generation.
- Once a FEAR and DREAMS submission passes review, the backend separately records an idempotent FAN reward and an ERC-1155 memorial-ticket reward.
- The Monad Adapter reads transactions, receipts, and events, and executes controlled contract writes.
- The Pinata Adapter uploads NFT images and metadata, and saves the CID and version.

API docs are available after the backend starts, at: `http://localhost:8000/docs`.

### 2.3 Smart Contracts

- `FanoraMembershipGateway`: dynamic membership fee, payment replay protection, fund custody, price changes, and withdrawal.
- `FanoraMembershipIdentity`: a non-transferable ERC-721 SBT, at most one identity per wallet; tier or certificate refresh never changes the tokenId.
- `FanoraCollectibles`: an ERC-1155 memorial asset, constraining category, supply, per-wallet limit, time window, claimKey, transfer policy, and metadata freezing.
- 19 Hardhat contract tests passing.

## 3. Monad Testnet Contract and Transaction Addresses

Network: Monad Testnet, Chain ID `10143`.

| Contract | Address | Deployment transaction |
| --- | --- | --- |
| Membership Gateway | [`0xd966...7A93`](https://testnet.monadvision.com/address/0xd966Fb616cBFd6c54d317Fc1d87344455e1F7A93) | [View transaction](https://testnet.monadvision.com/tx/0xd0f463fbeaad2f5a28d246f7843fdc3312468abeb05d36a0f588551cc19ad904) |
| Membership Identity | [`0xeE3c...5c85`](https://testnet.monadvision.com/address/0xeE3c3F36fF43aCB44F0F8271fbE7cdbAAcaF5c85) | [View transaction](https://testnet.monadvision.com/tx/0x31e4fd7670fd93021e8067312393a5b3c3ca2d9d3ea7ce81e764f69fd3fd323e) |
| Collectibles | [`0xB2ff...3A84`](https://testnet.monadvision.com/address/0xB2ffc47D5a9407f0118e12749847821530533A84) | [View transaction](https://testnet.monadvision.com/tx/0x2bc9713047531368dd54628f2679e2810e40f5b29b8c4e36a7830e3f987ad288) |

Full ABIs, addresses, and deployment blocks are at:

- `shared/contracts/monadTestnet.deployment.json`
- `contracts/deployments/monadTestnet.json`
- `shared/contracts/*.json`

## 4. How to View or Run It

### 4.1 Fastest Startup

Prepare Node.js 20+, Python 3.13, npm, and uv, and copy the environment-variable templates for both frontend and backend.

Start the backend:

```bash
cd backend
cp .env.example .env
make install
make migrate
make dev
```

Start the frontend:

```bash
cd frontend
cp .env.example .env.local
npm install
npm run dev
```

Visit [http://localhost:3000](http://localhost:3000) in a browser.

If you only need to view static pages and build output, you can start just the frontend; wallet login, community, FAN, membership certificates, and NFT data need both the backend and the database available.

### 4.2 Wallet and Testnet Setup

1. Switch your wallet to Monad Testnet, Chain ID `10143`.
2. Prepare a small amount of test MON, used for the formal-membership transaction.
3. In `frontend/.env.local`, configure the WalletConnect Project ID, API address, and the three public contract addresses.
4. In `backend/.env`, configure the database, Monad RPC, contract addresses, Pinata, and the necessary testnet operating wallet.
5. Private keys, the Pinata JWT, and the database password must only live locally or in a deployment secrets environment — never commit them to Git.

For detailed configuration, see:

- [Local development guide](../DEVELOPMENT.md)
- [Wallet and contract integration](../../frontend/WEB3_SETUP.md)
- [Contract deployment guide](../CONTRACT_DEPLOYMENT.md)

## 5. Which Features Are Genuinely Working

The following features aren't pure UI mocks — they're already connected to the backend, database, or Monad Testnet:

| Feature | Current real pathway |
| --- | --- |
| Wallet login | RainbowKit → challenge → wallet signature → FastAPI recovers address → session |
| Formal membership | Wallet calls the Gateway → Monad transaction → backend verifies event and confirmation count → membership activated |
| Community interaction | FastAPI + PostgreSQL store posts, replies, likes, favorites, and join relationships |
| Check-ins and quests | Server-side validation, quest-status recording, idempotent FAN ledger entries |
| AI Quest review | LangGraph rules and an optional LLM review; the conclusion is written to the database and decides whether quest FAN is granted |
| Fan profile | Aggregates behavior from the database, runs LangGraph, persists the result, and recommends currently eligible quests |
| FEAR and DREAMS | Fixed memorial image, AI review, 500 FAN, NFT reward status, and idempotent minting orchestration |
| NFT AI draft | Generates editable metadata; returns a Base64 image draft once the image model is configured |
| FAN and tiers | PostgreSQL available balance, lifetime total, and tier rules |
| Membership identity | Pinata metadata + Monad ERC-721 SBT |
| NFT publishing | Formal-member validation + FAN publishing fee + Pinata + ERC-1155 token type |
| NFT purchase | Buyer's FAN deducted + creator's FAN credited + ERC-1155 mint + collection record |
| Contract addresses | Already deployed to Monad Testnet, verifiable via the block explorer |

## 6. Which Features Are Still Mocks or Prototypes

- Some fan-profile cards, intro copy, and display data on the homepage are still static demo content.
- The local development database seeds community posts and quests, and some images come from the local `resources/` folder.
- When the OpenAI API isn't configured, the fan profile, content review, and NFT metadata fall back to deterministic rules; this is a genuinely working fallback path, but it doesn't mean a model call actually happened.
- When the OpenAI image model isn't configured or a call fails, no Base64 image is generated, but creators can still upload their own image.
- FEAR and DREAMS reward orchestration is complete, but the real upload and minting depend on Pinata, the Monad contract address, and the operating wallet; when configuration is missing, it's clearly recorded as `WAITING_CONFIGURATION` rather than faking success.
- `manual_review` already has a structured status and record, but there's no operations review UI yet.
- Raw NFT images can currently be stored as Base64 in PostgreSQL, which is a prototype approach; production should migrate to object storage.
- The current NFT marketplace is a FAN-driven primary publish/purchase experience — it isn't an on-chain secondary market, auction, or royalty system.

## 7. Current Verification Results

| Check | Result |
| --- | --- |
| Frontend startup and page rendering | Pass |
| Frontend TypeScript | Pass |
| All configured frontend test scripts | Pass |
| Frontend production build | Pass, generating 16 page routes |
| Frontend ESLint | 0 errors, 4 warnings |
| Backend LangGraph, Quest, NFT, and `/profile/me` targeted tests | Pass |
| Backend Ruff | Pass |
| Full backend Pytest suite | 39 passing, 3 pre-existing failures |
| Backend LangGraph-related Pyright | 0 errors |
| Contract Hardhat tests | 19 passing |

## 8. Current Known Issues

1. `manual_review` still has no operations review UI; related submissions stay in the claimed state.
2. Migrating a fresh SQLite database from the earliest Alembic version hits historical PostgreSQL-specific `ALTER` statements; deployment should use PostgreSQL and verify against a backup or temporary database first.
3. The frontend has 4 pre-existing Hook/image-optimization warnings.
4. The full backend test suite still has 3 pre-existing failures: 1 for community two-level comments/interaction, 2 for membership payment — unrelated to this round's LangGraph changes.
5. On-chain writes mostly wait for confirmation within the HTTP request itself, lacking a reliable background queue, automatic retries, chain-reorg handling, and full event reconciliation.
6. Full compensation, refunds, delisting, and a governance UI for failed NFT publishing/purchases aren't complete yet.
7. Testnet operating roles currently share the deployment wallet; production needs minimal-privilege accounts split out, with admin privileges migrated to a multisig.

## 9. Recommended Demo Scope

For Week 3, it's recommended to focus on the following six flows, without needing to demo production-governance capabilities that aren't finished yet:

1. Homepage → connect wallet → sign in → enter personal collection.
2. Official community → daily check-in or quest → FAN balance and tier change.
3. FEAR and DREAMS → submit a live-event memory → view AI review, FAN, and memorial-ticket status.
4. Profile → view the database-driven fan-profile score and quest recommendations.
5. NFT marketplace → AI-generate an editable draft and image → confirm, then publish or buy with FAN.
6. Formal member → generate/refresh the ERC-721 membership certificate → open the MonadVision link.

For the detailed demo steps, see [DEMO_GUIDE.md](./DEMO_GUIDE.md); for the LangGraph implementation and deployment boundaries, see [LANGGRAPH_IMPLEMENTATION.md](./LANGGRAPH_IMPLEMENTATION.md).
