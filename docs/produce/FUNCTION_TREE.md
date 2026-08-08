# Fanora Function Tree

This document maps user-visible features down to pages, backend capabilities, and external systems, for demo navigation, test coverage, and development orientation.

## 1. Overall Function Tree

```text
Fanora
├── 1. Identity & Membership
│   ├── Wallet connection & network switching
│   ├── Challenge / signature login
│   ├── Official membership activation & payment verification
│   ├── ERC-721 SBT membership identity
│   └── Dynamic membership card & level sync
├── 2. Community & Content
│   ├── Joining the official community
│   ├── Post publishing, details, and images
│   ├── Replies, second-level replies, and images
│   ├── Likes, favorites, and reply likes
│   └── Public fan homepage
├── 3. Tasks, Check-Ins & FAN
│   ├── Daily check-in and streak count
│   ├── Task list, claiming, submission, and completion
│   ├── Content review and task auditing
│   ├── FAN balance, lifetime accumulation, and transaction history
│   ├── Membership level sync
│   └── FAN leaderboard
├── 4. AI NFT Studio
│   ├── Multi-turn story interview
│   ├── NFT name, description, prompt, and attribute refinement
│   ├── Database visual template library
│   ├── Building a template from a post, NFT, or uploaded image
│   ├── Visual style and multimodal reference images
│   ├── Template recommendation and save-as tools
│   └── Conditional image generation and COS preview
├── 5. Memory Forge
│   ├── AI five-dimension analysis and RareScore
│   ├── Quantity, price, and mode recommendations
│   ├── Success-rate calculation
│   ├── FAN / Credit settlement
│   ├── Auditable success or failure determination
│   └── Memory Fragment and redemption
├── 6. NFT Issuance & Marketplace
│   ├── COS URL normalization
│   ├── Pinata image and metadata pinning
│   ├── ERC-1155 token type creation
│   ├── Creator's first-copy mint
│   ├── Gallery display, likes, and favorites
│   ├── FAN purchase and buyer mint
│   └── Collection and avatar setting
└── 7. Platform Infrastructure
    ├── PostgreSQL and Alembic
    ├── LangGraph Checkpoint
    ├── COS / Pinata / Monad adapters
    ├── Structured logging and Request ID
    ├── Prometheus and optional Langfuse
    └── Rate limiting, idempotency, fallback, and refunds
```

## 2. Page Navigation

| Page | Primary User | Core Functionality |
| --- | --- | --- |
| `/` | Visitor, fan | Product entry point, Web3 identity path, Agent creation intro, popular tasks |
| `/login` | Visitor | Wallet connection, signature login, Monad network guidance |
| `/membership/join` | Logged-in user | Official membership activation, activation status, on-chain result |
| `/community` | Fan | Community feed, posting, images, interaction, and favorites |
| `/community/posts/[postId]` | Fan | Post detail, replies, second-level replies, and likes |
| `/community/tasks` | Official member | Task browsing, claiming, submission, completion, and rewards |
| `/community/leaderboard` | All users | FAN lifetime-accumulation leaderboard |
| `/community/creations` | Fan | Aggregated community creation content |
| `/collections` | All users | NFT Gallery, filtering, likes, favorites, and purchases |
| `/collections/create` | Official member | Agent co-creation, templates, reference images, Forge, and publishing |
| `/collection` | Logged-in user | My membership identity, NFTs, Badges, and creations |
| `/collection/[id]` | All users | Details for a specific collection |
| `/item/[id]` | All users | NFT details and purchase |
| `/profile` | Logged-in user | Personal profile, membership, and growth data |
| `/users/[userId]` | All users | Public fan profile and collection |

## 3. Feature-to-API Mapping

All paths default to the `/api/v1` prefix.

### 3.1 Identity and Membership

| Feature | API | Permission / Result |
| --- | --- | --- |
| Create a login challenge | `POST /auth/challenge` | Public; returns the message to be signed |
| Wallet signature login | `POST /auth/wallet` | Verifies the signature and creates a session |
| Log out | `POST /auth/logout` | Logged-in user; invalidates the current session |
| Query membership status | `GET /membership/me` | Logged-in user |
| Free activation | `POST /membership/activate-free` | Only when `MEMBERSHIP_FEE_WEI=0`; performs on-chain activation |
| Verify paid activation | `POST /membership/verify` | Verifies the transaction and payment facts |
| Query level rules | `GET /membership-levels` | Public |
| Sync on-chain identity | `POST /nft/identity/sync` | Logged-in user |
| Generate / refresh membership card | `POST /nft/identity/card`, `/refresh` | Official member |

### 3.2 Community, Tasks, and FAN

| Feature | API |
| --- | --- |
| Official community | `GET/PATCH /community`, `POST /community/join` |
| Posts | `GET/POST /community/posts`, `GET /community/posts/{id}` |
| Replies | `POST /community/posts/{id}/replies` |
| Content interaction | `POST /community/posts/{id}/like`, `bookmark`, `POST /community/replies/{id}/like` |
| Tasks | `GET/POST /tasks`, `POST /tasks/{id}/claim`, `complete`, `status` |
| Check-in | `GET /check-ins/me`, `POST /check-ins` |
| FAN transaction history | `GET /fan-tokens/me/ledger` |
| Leaderboard | `GET /fan-tokens/leaderboard` |
| Image upload | `POST /media/images`; uploads to COS, returns the URL |

### 3.3 AI Studio, Forge, and NFT

| Feature | API |
| --- | --- |
| Agent conversation | `POST /nft/creations/agent/chat` |
| Template list / create | `GET/POST /nft/creations/agent/templates` |
| Style list | `GET /nft/creations/agent/styles` |
| Uploaded-image analysis | `POST /nft/creations/agent/analyze-upload` |
| Forge analysis | `POST /nft/forge/analyze` |
| Modify issuance strategy | `PATCH /nft/forge/{sessionId}/strategy` |
| Start / retry Forge | `POST /nft/forge/{sessionId}/start`, `retry` |
| Select an image version | `POST /nft/forge/{sessionId}/select-version` |
| Fragment | `GET /nft/fragments/me`, `POST /nft/fragments/redeem` |
| Publish NFT | `POST /nft/creations` |
| Gallery / details | `GET /nft/creations`, `GET /nft/creations/{id}` |
| Like / favorite | `POST /nft/creations/{id}/like`, `favorite` |
| FAN purchase | `POST /nft/creations/{id}/buy` |
| My collection / creations | `GET /nft/me`, `GET /nft/me/creations` |

## 4. Roles and Permissions

| Role | Capability Boundary |
| --- | --- |
| Visitor | Browse the homepage, Gallery, public community content, user homepages, and level rules |
| Logged-in user | Manage session, view personal profile, join the community, check membership status |
| Official member | Post and reply, claim tasks, check in, Agent creation, Forge, publishing, and purchasing |
| Community operator / admin | Create and manage tasks, community configuration, manual FAN adjustments, and other protected operations |
| Backend operator | Uses a server-side private key to perform membership, ERC-1155 creation, and minting; the private key never enters the browser |

## 5. Key Business Constraints

- Business images are persisted to COS, with the database storing the URL — never the Base64 body.
- The final on-chain NFT image and metadata use Pinata IPFS; a temporary AI preview is not the same as an on-chain asset.
- The LLM never directly deducts FAN, never modifies permissions, never decides a random outcome, and never directly holds a contract private key.
- An NFT publish must reference the current user's `SUCCESS` Forge Session, with the selected image version matching.
- Spending FAN only affects the spendable balance — it never rolls back a lifetime membership level.
- Idempotency keys are used to prevent duplicate rewards, duplicate charges, duplicate Fragments, and duplicate mint orchestration.
