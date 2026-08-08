# Fanora Project Overview

> An AI-Agent-driven Web3 protocol for fan identity, community contribution, and memory-NFT co-creation
> Network: Monad Testnet · Hackathon MVP: 2026-08

## 1. One-Sentence Introduction

Fanora lets fans earn FAN and an on-chain identity through genuine community participation, then has an AI Agent continuously turn their story into a collectible NFT or fan merchandise; at publish time, Memory Forge provides an issuance strategy and an auditable determination, and a successful work is ultimately pinned to IPFS and minted on Monad.

**Core idea: contribution creates identity, story becomes a work, strategy manages issuance risk, and the chain proves final ownership.**

## 2. Problems and Solutions

| Industry Problem | Fanora's Solution |
| --- | --- |
| Fan contributions are scattered and never form a lasting identity | Check-ins, tasks, and interactions are consolidated into a FAN ledger and lifetime growth level |
| AI image generation lacks a genuine story and continuity | LangGraph preserves History and State, continuously refining the same work across a multi-turn conversation |
| Reference images and visual style are easy to lose control of | The database template prompt, the user's style, and multimodal reference images jointly constrain generation |
| NFT issuance lacks strategy and a sense of participation | Five-dimension analysis automatically suggests supply, price, and a Forge mode |
| A random failure could damage the asset | Forge only decides whether to proceed to issuance; on failure, the work is preserved and a Memory Fragment is issued |
| No community loop after an NFT is issued | The Gallery provides likes, favorites, FAN purchases, and creator payback |

## 3. Product Loop

```mermaid
flowchart LR
    A["Wallet Login & Official Membership"] --> B["Community, Tasks & Check-In"]
    B --> C["Earn FAN & Level Growth"]
    C --> D["Story & Art Agent Co-Creation"]
    D --> E["Image Preview & Five-Dimension Analysis"]
    E --> F["Memory Forge"]
    F -->|"Issuance succeeds"| G["IPFS + Monad ERC-1155"]
    F -->|"Issuance fails"| H["Work preserved + Fragment"]
    H --> E
    G --> I["Gallery, Collecting & FAN Purchase"]
    I --> C
```

## 4. Hackathon MVP Demo Path

```mermaid
sequenceDiagram
    actor Fan as "Fan"
    participant Web as "Fanora Web"
    participant Agent as "LangGraph Agent"
    participant AI as "LLM / Image Model"
    participant Forge as "Memory Forge"
    participant Storage as "COS / IPFS"
    participant Monad as "Monad Contracts"

    Fan->>Web: "Sign in with wallet and activate membership"
    Fan->>Web: "Check in or complete a task to earn FAN"
    Fan->>Agent: "Tell the story across multiple turns and choose a template/style"
    Agent->>AI: "Refine the name, description, and art prompt"
    Agent->>AI: "Generate a preview with reference images once rules are met"
    Agent->>Storage: "Upload preview to COS"
    Web->>Forge: "Automatic five-dimension analysis"
    Forge-->>Web: "RareScore and suggested quantity/price"
    Fan->>Forge: "Confirm issuance"
    alt "Issuance succeeds"
        Web->>Storage: "Pin the image and metadata to IPFS"
        Web->>Monad: "Create the ERC-1155 type and mint"
    else "Issuance fails"
        Forge-->>Web: "Keep the draft and add a Fragment"
    end
```

Within 3 minutes, judges can observe: identity activation, contribution growth, multi-turn Agent co-creation, reference-image generation, five-dimension analysis, the Forge determination, and the on-chain collecting loop.

## 5. Core Features

### 5.1 Identity and Membership

- Wallet connection via RainbowKit + wagmi + viem.
- Challenge/signature login and a server-side session.
- Monad Gateway official membership activation and payment verification.
- A non-transferable ERC-721 membership identity, with an updatable level and metadata.
- A dynamic membership card synced to the personal homepage and Collection.

### 5.2 Community, Tasks, and FAN

- Community posts, replies, second-level replies, likes, and favorites.
- Daily check-in, task claiming, material submission, content validation, and reward auditing.
- `fan_token_balance` represents the spendable balance; `fan_token_lifetime_earned` represents the lifetime growth value.
- Spending FAN does not lower the membership level; a level change triggers a membership card refresh.
- A leaderboard, a public fan profile, and a personal collection page.

### 5.3 AI NFT Studio

- `/collections/create` provides visual templates, an Agent conversation, and a work preview.
- Templates are stored in the database, and can be created from an uploaded image, a community post, or an existing NFT.
- Each conversation turn continuously refines the short name, work description, English image-generation prompt, and public attributes.
- Three tool categories: `select_visual_template`, `save_visual_template`, and `generate_nft_image`.
- An explicit image-generation instruction forces the image tool to be called; when there's no first preview yet, the second turn automatically attempts generation.
- Otherwise, an image is only generated when the template, style, reference image, or prompt has meaningfully changed and the state is mature.

### 5.4 Memory Forge

The AI five-dimension analysis computes a RareScore:

```text
RareScore = Originality × 25%
          + Visual Quality × 20%
          + Fan Emotion × 25%
          + Scarcity × 20%
          + Community Potential × 10%
```

| Mode | FAN Cost | Probability Modifier |
| --- | ---: | ---: |
| Stable | 10 | +15 |
| Focused | 20 | 0 |
| Legendary | 40 | -15 |

```text
QualityFactor = 35 + RareScore × 0.45

SuccessRate = clamp(
  (QualityFactor + SupplyFit + PriceFit + LevelBonus + ModeModifier)
  × MarketExposureMultiplier,
  20,
  95
)
```

The current outcome is only **issuance success** or **issuance failure**. A failure does not destroy the story or preview, and adds 1 Memory Fragment; 5 Fragments can be redeemed for one Stable credit, and 10 for one Focused credit.

### 5.5 NFT Issuance and Collecting

The official publishing path is only entered once issuance succeeds:

```mermaid
flowchart LR
    A["Validate Forge SUCCESS"] --> B["Normalize the COS URL"]
    B --> C["Pin the image to Pinata IPFS"]
    C --> D["Pin the metadata to IPFS"]
    D --> E["Create the ERC-1155 Token Type"]
    E --> F["Mint the creator's first copy"]
    F --> G["Deduct the publishing fee and mark PUBLISHED"]
```

- The Gallery displays price, supply, author, membership level, and public attributes.
- Supports likes, favorites, and FAN purchases.
- A purchase executes an on-chain mint; the service layer handles a FAN refund on failure.
- Collection aggregates membership identity, Badges, ERC-1155 collectibles, and created works.

## 6. Overall Architecture

```mermaid
flowchart TB
    subgraph Client["Next.js 15 Client"]
        UI["Login / Community / Gallery / Studio"]
        Wallet["RainbowKit / wagmi / viem"]
    end

    subgraph Server["FastAPI Application"]
        API["REST API"]
        Domain["Membership / Community / FAN / NFT Services"]
        Agents["LangGraph Agents"]
        Forge["Deterministic Forge Service"]
    end

    subgraph Data["Data & Media"]
        PG[("PostgreSQL")]
        CP[("LangGraph Checkpoint")]
        Bee["COS"]
        IPFS["Pinata IPFS"]
    end

    subgraph Chain["Monad Testnet"]
        Gateway["Membership Gateway"]
        SBT["ERC-721 Membership SBT"]
        ERC1155["ERC-1155 Collectibles"]
    end

    UI --> API
    Wallet --> Gateway
    API --> Domain
    API --> Agents
    Domain --> Forge
    Domain --> PG
    Agents --> CP
    Agents --> Bee
    Domain --> IPFS
    Domain --> Gateway
    Domain --> SBT
    Domain --> ERC1155
```

Key principle: **the LLM is responsible for understanding, recommending, and creating; deterministic services are responsible for permissions, FAN, probability, idempotency, the database, and on-chain transactions.**

## 7. Sources of Truth for Data

| Data or Behavior | Source of Truth |
| --- | --- |
| Users, sessions, community, tasks, FAN, Forge | PostgreSQL |
| Agent multi-turn conversation state | LangGraph Checkpoint; falls back in-process when unavailable |
| Posts, replies, tasks, templates, reference images, AI previews | COS URL |
| Final NFT image and metadata | Pinata IPFS |
| Official membership identity | Monad ERC-721 SBT |
| NFTs, Badges, and holding relationships | Monad ERC-1155; PostgreSQL builds the business index |

## 8. Monad Contracts

| Contract | Address | Responsibility |
| --- | --- | --- |
| `FanoraMembershipGateway` | `0x5e03167C671c40e40435769E2A5a0ba0D1c22b9F` | Membership activation, dynamic fee, payment replay protection |
| `FanoraMembershipIdentity` | `0xeE3c3F36fF43aCB44F0F8271fbE7cdbAAcaF5c85` | Non-transferable ERC-721 membership identity |
| `FanoraCollectibles` | `0xB2ffc47D5a9407f0118e12749847821530533A84` | ERC-1155 NFTs, Badges, and collectibles |

Network: Monad Testnet, Chain ID `10143`. The deployment facts are governed by `shared/contracts/monadTestnet.deployment.json`.

## 9. Technology Stack

| Layer | Technology |
| --- | --- |
| Web | Next.js 15, React 19, TypeScript, RainbowKit, wagmi, viem |
| API | FastAPI, Python 3.13, SQLModel, Pydantic, Alembic |
| Agent | LangGraph, LangChain Core, structured LLM output, multimodal image model |
| Storage | PostgreSQL, optional Redis/Valkey, COS, Pinata IPFS |
| Chain | Solidity, Hardhat, web3.py, Monad Testnet |
| Operations | Structlog, Prometheus, optional Langfuse, endpoint latency metrics |

## 10. Current MVP Boundary

Already implemented:

- Wallet login, official membership, on-chain identity, and a dynamic membership card.
- Community, tasks, check-ins, FAN, levels, a leaderboard, and a fan profile.
- Database visual templates, a multi-turn NFT Agent, tools, reference images, and multimodal previews.
- Five-dimension analysis, issuance recommendations, three Forge modes, Fragments, and idempotent settlement.
- The COS, Pinata IPFS, and Monad ERC-1155 publishing path.
- Gallery, likes, favorites, FAN purchases, and Collection.

Not part of this MVP: a multi-community operations backend, a secondary market, cross-chain assets, decentralized governance, a rights-clearance service, and fiat payment.

## 11. Running Locally

```bash
# Backend
cd backend
cp .env.example .env
make install
make migrate
make dev
```

```bash
# Frontend
cd frontend
cp .env.example .env.local
npm install
npm run dev
```

- Web: `http://localhost:3000`
- API Docs: `http://localhost:8000/docs`
- Health: `http://localhost:8000/api/v1/health`

The server side needs at minimum the database, LLM, COS, Pinata, Monad RPC, operations wallet, and contract addresses configured; the frontend only configures public `NEXT_PUBLIC_*` variables — never place a private key or server-side token there.

## 12. Continue Reading

- [Function Tree](FUNCTION_TREE.md)
- [System Architecture](ARCHITECTURE.md)
- [AI Agent Design](AI_AGENT_DESIGN.md)
- [System Requirements](SYSTEM_REQUIREMENTS.md)
- [Repository Home](../../README.md)

Fanora doesn't simply turn a fan's story into a single AI-generated image — it connects contribution, identity, creation, strategy, collecting, and on-chain proof into a sustainably running fan-economy loop.
