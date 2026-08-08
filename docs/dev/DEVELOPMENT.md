# Fanora Local Development Guide

> Last updated: 2026-07-23\
> This document describes the frontend/backend, database, Pinata, Monad contract, and release sync workflows currently executable with the code as-is.

## 1. Prerequisites

- Node.js 20+
- npm
- Python 3.13 (recommended)
- [uv](https://docs.astral.sh/uv/)
- Docker Desktop (recommended for local PostgreSQL)
- A Monad Testnet test wallet (only needed for actual deployment or transactions)

Do not install the frontend, backend, and Hardhat dependencies into the same directory.

## 2. Recommended Startup Order

```text
PostgreSQL
  → FastAPI / migration
  → Next.js
  → Compile, test, or release the official contracts as needed
```

### 2.1 Start PostgreSQL

```bash
cd backend
make db-up
```

Create a Git-ignored `backend/.env.local` to override the default SQLite or remote database:

```env
DATABASE_URL=postgresql+psycopg://fanora:fanora-local-password@127.0.0.1:5432/fanora
AUTO_CREATE_SCHEMA=false
```

Apply migrations:

```bash
make migrate
```

Common database commands:

```bash
make db-status
make db-logs
make db-down
```

### 2.2 Start the Backend

```bash
cd backend
curl -LsSf https://astral.sh/uv/install.sh | sh
cp .env.example .env
make install
make migrate
make dev
```

Default addresses:

- API: `http://localhost:8000`
- OpenAPI: `http://localhost:8000/docs`
- Health check: `http://localhost:8000/api/v1/health`

You can also start the API, PostgreSQL, and Valkey together:

```bash
make docker-up
```

Full development stack including Prometheus and Grafana:

```bash
make stack-up
```

### 2.3 Start the Frontend

```bash
cd frontend
cp .env.example .env.local
npm install
npm run dev
```

Default address: `http://localhost:3000`.

Common pages:

- Login: `http://localhost:3000/login`
- Profile: `http://localhost:3000/profile`
- Official membership: `http://localhost:3000/membership/join`
- Official community: `http://localhost:3000/community`
- Fan task center: `http://localhost:3000/community/tasks`
- FEAR and DREAMS commemorative ticket task: `http://localhost:3000/community/tasks/fear-and-dreams`
- Creation community waterfall feed: `http://localhost:3000/community/creations`
- Fan NFT plaza: `http://localhost:3000/collections`
- Publish fan NFT: `http://localhost:3000/collections/create`
- My membership card and collection: `http://localhost:3000/collection`

Frontend business requests uniformly go through Axios to `NEXT_PUBLIC_API_URL`.

## 3. Current Backend Endpoints

### 3.1 Authentication and Users

- `POST /api/v1/auth/challenge`
- `POST /api/v1/auth/wallet`
- `POST /api/v1/auth/logout`
- `GET /api/v1/users/me`
- `PATCH /api/v1/users/me`

### 3.2 Official Community and Membership

- `GET /api/v1/communities`: current compatibility endpoint; the MVP only reads the single Fanora official community from it.
- `PATCH /api/v1/communities/{official_community_id}`: maintain the official community's profile.
- `POST /api/v1/communities/{official_community_id}/join`: join the official community.
- `GET /api/v1/membership-levels`
- `GET /api/v1/membership/me`
- `POST /api/v1/membership/verify`

### 3.3 Check-In, Creation, Tasks, and Fan Token

- `GET /api/v1/community`: reads the single official community along with member/content statistics.
- `POST /api/v1/community/join`: idempotently join the official community.
- `GET|POST /api/v1/community/posts`: browse or publish community creations.
- `GET /api/v1/community/posts/{post_id}`: post details and reply list.
- `POST /api/v1/community/posts/{post_id}/replies`: publish a reply; if the corresponding task has already been claimed, the server directly verifies it and issues the reward.
- `POST /api/v1/community/posts`: the body is saved as Markdown, with the cover image submitted separately via `cover_url`; local uploads are converted into a Base64 data URL as JPEG, PNG, WebP, or GIF, capped at 1 MB.
- `POST /api/v1/community/posts/{post_id}/like`: idempotently toggle a creation's like status.
- `POST /api/v1/community/posts/{post_id}/bookmark`: idempotently toggle a creation's favorite status.
- `POST /api/v1/community/replies/{reply_id}/like`: toggle a comment's like status.

Comments support a two-level structure via `parent_reply_id`: a top-level comment can have child comments, but a child comment cannot produce a further third level of nesting. Creation covers support JPEG, PNG, WebP, or GIF, capped at 1 MB.
- `GET /api/v1/check-ins/me`, `POST /api/v1/check-ins`: daily check-in on Beijing time, succeeding only once per calendar day.
- `GET /api/v1/tasks`, `POST /api/v1/tasks/{task_id}/claim`: browse and idempotently claim tasks; the response includes a unified `presentation` action and display configuration.
- `POST /api/v1/tasks/{task_id}/complete`: complete a dedicated-page task; currently requires submitting an interaction record, only supports `page_action`, with subsequent NFT claiming still needing separate on-chain verification.
- `POST /api/v1/tasks`, `PUT /api/v1/tasks/{task_id}`, `POST /api/v1/tasks/{task_id}/status`: creator task management.
- `GET /api/v1/fan-tokens/me/ledger`: the current user's immutable FAN transaction history.
- `POST /api/v1/fan-tokens/admin/adjustments`: admin positive/negative corrections via a new transaction entry.
- `PUT /api/v1/admin/users/{user_id}/roles/creator`: admin grants the creator role.

### 3.4 Membership Card, Collection, and Fan NFT Marketplace

- `GET /api/v1/nft/me`: reads the current user's ERC-721 membership card, ERC-1155 collection, and publish history.
- `POST /api/v1/nft/identity/sync`: creates or syncs the same ERC-721 identity token based on the current official membership level.
- `POST /api/v1/nft/identity/card`, `POST /api/v1/nft/identity/card/refresh`: generate or refresh the membership card image and metadata, with the tokenId unchanged.
- `GET /api/v1/nft/creations`, `GET /api/v1/nft/creations/{creation_id}`: read the public fan NFT marketplace and details.
- `POST /api/v1/nft/creations`: official members publish a limited-edition NFT; upon success, the publishing fee is deducted and a `FAN_LIMITED_NFT` token type is created.
- `POST /api/v1/nft/creations/{creation_id}/like`, `/favorite`: toggle like and favorite.
- `POST /api/v1/nft/creations/{creation_id}/buy`: purchase using FAN — the buyer's FAN is deducted, the creator receives FAN, and the backend mints an ERC-1155 to the buyer.
- `POST /api/v1/nft/collectibles/{token_type_id}/avatar`: set an owned collectible as the personal avatar.

Task completion is uniformly funneled through the task completion module: `post_reply` is triggered by a valid reply, `daily_check_in` is triggered by check-in, `content_publish` is triggered by a community creation matching the required category, and `page_action` is triggered by a dedicated event page; `streak`, `event_check_in`, and `future` are reserved for upcoming task types. `content_publish`, `post_reply`, and `page_action` go through a lenient genuine-participation review; the review only excludes content that is clearly irrelevant, meaningless characters, spam ads, or empty task-farming filler — it does not judge literary quality. Rewards use a snapshot taken at claim time, FAN transactions use a unique idempotency key, and replayed requests do not issue duplicate rewards. `frontend/data/fanora.ts`'s `fanTaskCatalog` is the shared display catalog used by the homepage activities, popular tasks, and task center; the backend remains the source of truth for claim status, verification results, and point transactions.

The current code still retains generic community tables and some plural routes, but do not create a second community within the MVP, and do not continue developing community search, pagination, independent points, independent tasks, independent levels, a Badge namespace, or multi-admin capability. The target API will gradually converge to the singular `/community` path.

The creation body uses `MarkdownEditor` on the frontend for editing and preview; details and edit preview are both rendered via `MarkdownContent` using GitHub Flavored Markdown. The renderer does not enable raw HTML; the article detail page follows the order "category & title → author → large cover image → Markdown body." The list summary is generated server-side by stripping common Markdown markup.

The new Railway database uses the single-file `20260723_v1` Alembic baseline; on application startup, the default community, posts, tasks, membership levels, and business FAN rules are idempotently backfilled. When you need to sync additional content from the test database to Railway, run:

```bash
cd backend
SOURCE_DATABASE_URL='local test PostgreSQL connection string' \
TARGET_DATABASE_URL='Railway PostgreSQL connection string' \
PYTHONPATH=. uv run python scripts/seed_eason_fan_attraction_posts.py --dry-run

SOURCE_DATABASE_URL='local test PostgreSQL connection string' \
TARGET_DATABASE_URL='Railway PostgreSQL connection string' \
PYTHONPATH=. uv run python scripts/seed_eason_fan_attraction_posts.py
```

The script copies the official community's `community_posts` and `fan_tasks` as-is, including any Base64 images, body text, status, timestamps, and JSON configuration already in the database. To satisfy foreign keys, it first syncs the users and official community referenced by these records, then upserts posts and tasks in sequence; the entire target-database write happens within a single transaction. The current Base64 data URL approach is used for the prototype stage and should be migrated to object storage long-term.

The ERC-721 identity, ERC-1155 commemorative assets, limited-edition fan NFT publish/purchase, and Pinata adapter are already integrated. On-chain asset tasks, automatic claiming of task-limited Badges, background retries, and persistent event reconciliation remain to be completed.

## 4. Local Configuration for Official Membership

The release script automatically syncs the Gateway, current fee fallback value, and fund address to `backend/.env`:

```env
MEMBERSHIP_PAYMENT_CONTRACT_ADDRESS=0xd966...
MEMBERSHIP_TREASURY_ADDRESS=0xYourMonadTestnetFundAddress
MEMBERSHIP_FEE_WEI=1000000000000000000
MEMBERSHIP_MIN_CONFIRMATIONS=1
```

The actual payment amount reads the Gateway's `membershipFee`; `MEMBERSHIP_FEE_WEI` is only used as a fallback value when the on-chain read temporarily fails. When the payment contract is not configured, the payment page only shows a configuration hint and does not call the wallet to send a transaction.

## 5. Wallet and Private Key Security

- Wallet private keys, mnemonics, and account backups are managed solely by the user's wallet app — the Fanora frontend and backend never read or export them.
- Fanora pages do not provide any private key or mnemonic export entry point.
- During development and testing, never print, screenshot, copy into logs, or persist a real private key.
- `OPERATOR_PRIVATE_KEY` and `DEPLOYER_PRIVATE_KEY` must only use dedicated Monad Testnet wallets.
- Do not use a primary wallet holding real assets for testing.

## 6. Contract Development

### 6.1 Current Code Status

The early `ProofOfFandomBadge.sol` prototype has been removed. The current contracts are:

- `FanoraMembershipGateway`: precisely collects the current membership fee, prevents payment replay, holds funds in custody, and supports admin fee changes and withdrawal.
- `FanoraMembershipIdentity`: ERC-721 SBT membership identity, level, and metadata versioning.
- `FanoraCollectibles`: ERC-1155 concert commemorative cards, limited-edition fan NFTs, custom badges, and task-limited Badges.

### 6.2 Compiling and Testing the Official Contracts

```bash
cd contracts
cp .env.example .env
npm install
npm run compile
npm test
```

After preparing a testnet deployment wallet, you can run a one-command release:

```bash
npm run release:testnet
```

This command runs tests, compilation, deployment, ABI export, frontend/backend environment variable sync, and on-chain re-verification in sequence. Before deploying, confirm `.env` is not tracked by Git; see `docs/CONTRACT_DEPLOYMENT.md` for the full parameters.

### 6.3 Testnet Configuration

The current Monad Testnet deployment addresses are stored in `contracts/deployments/monadTestnet.json`, with a public copy at `shared/contracts/monadTestnet.deployment.json`. The ABI is uniformly generated into `shared/contracts` by `contracts/scripts/export-abis.ts`.

## 7. Pinata and NFT Metadata

### 7.1 Current Status

The backend currently integrates Pinata image and metadata upload, Gateway URL, timeout, and limited retries. `PINATA_JWT` may only be configured on the backend, and must never use the `NEXT_PUBLIC_` prefix.

### 7.2 Server-Side Configuration

```text
PINATA_JWT
PINATA_API_URL
PINATA_GATEWAY_URL
PINATA_TIMEOUT_SECONDS
PINATA_MAX_RETRIES
NFT_MAX_IMAGE_BYTES
NFT_MIN_IMAGE_DIMENSION
NFT_MAX_IMAGE_DIMENSION
NFT_PUBLISH_FEE_FAN_TOKENS
NFT_MIN_PRICE_FAN_TOKENS
NFT_MAX_PRICE_FAN_TOKENS
NFT_MIN_SUPPLY
NFT_MAX_SUPPLY
```

Requirements:

- The Pinata JWT may only exist in the backend secrets environment.
- Fan-published NFTs no longer go through admin review; upon a successful publish, the image and metadata are pinned to Pinata directly.
- The backend uploads the image first, then generates the metadata JSON referencing the image CID.
- The contract stores `ipfs://metadataCid`; the Gateway URL is used only for display.
- A successful Pinata upload does not imply a successful on-chain mint — the two statuses are recorded separately.
- Successfully publishing a limited-edition NFT consumes 100 FAN; upon a successful purchase, FAN is deducted from the buyer, the creator receives FAN, and the backend calls ERC-1155 mint to the buyer.

## 8. Testing and Checks

### 8.1 Frontend

```bash
cd frontend
npm run lint
npm run typecheck
npm run build
```

Specific tests:

```bash
npm run test:api-timeout
npm run test:avatar
npm run test:header
npm run test:hero-animation
npm run test:fan-token
npm run test:membership
npm run test:official-membership
npm run test:community
npm run test:video-sound
npm run test:wallet-login
```

### 8.2 Backend

```bash
cd backend
make check
```

Equivalent split commands:

```bash
make lint
make typecheck
make test
```

### 8.3 Contracts

```bash
cd contracts
npm run compile
npm test
```

The current official contracts already have 19 tests, covering the ERC-721 SBT, membership card metadata refresh, operationId, ERC-1155 supply, per-wallet cap, time window, claimKey, metadata freezing, and malicious receivers.

## 9. Frequently Asked Questions

### The new database has no default community or tasks

`backend/app/services/product_seed.py` idempotently backfills the system user, official community, default posts, tasks, membership levels, and the FAN rules currently in business use once the schema is ready, without overwriting records already maintained by operations staff. The Railway production environment should use `AUTO_CREATE_SCHEMA=false`, with the table structure managed by Alembic; see `RAILWAY_DEPLOYMENT.md` for deployment details.

### The database connection takes a long time

- Confirm local PostgreSQL has started: `make db-status`.
- Check whether `.env.local` still points to an unreachable remote database.
- This project's database and frontend API timeouts are both uniformly set to 60 seconds — do not mask a database issue by shortening the client timeout.

### The frontend shows the backend as unavailable

- Check `NEXT_PUBLIC_API_URL=http://localhost:8000/api/v1`.
- Visit the health check endpoint to confirm FastAPI is running.
- Check whether browser requests are being blocked by CORS or authentication state.

### The membership join button cannot send a transaction

- Confirm `MEMBERSHIP_TREASURY_ADDRESS` is configured.
- Confirm the wallet is on Monad Testnet.
- Confirm the wallet has test MON.

### The contract address is empty

Run `cd contracts && npm run sync:testnet` to re-sync the frontend and backend environment variables using `contracts/deployments/monadTestnet.json`, then restart FastAPI and Next.js.

## 10. Related Documents

- [Documentation Hub](./README.md)
- [Product and Development Requirements](./PRODUCT_REQUIREMENTS.md)
- [Technical Architecture](./ARCHITECTURE.md)
- [MVP Roadmap](./MVP_ROADMAP.md)
- [Contract Release Guide](./CONTRACT_DEPLOYMENT.md)
- [2026-07-21 Delivery Summary](./DELIVERY_SUMMARY_2026-07-21.md)
- [2026-07-23 Delivery Summary](./DELIVERY_SUMMARY_2026-07-23.md)
