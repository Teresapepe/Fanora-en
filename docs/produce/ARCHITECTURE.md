# Fanora System Architecture

## 1. Architectural Goals

Fanora's architecture is designed around four goals:

1. **AI is evolvable, asset operations are deterministic**: the Agent is responsible for understanding and creation, while domain services are responsible for permissions, balances, probability, and on-chain writes.
2. **Clear division between on-chain and in-app responsibilities**: high-frequency community and FAN data stays in PostgreSQL, while final identity and collectibles go on Monad.
3. **Media is layered by lifecycle**: business images use a COS URL, while the final NFT image and metadata are pinned to IPFS.
4. **Failures are recoverable, operations are auditable**: transactions, idempotency keys, state machines, on-chain operation records, and structured logging together protect critical flows.

## 2. System Context

```mermaid
flowchart LR
    Fan["Fan User"] --> Web["Fanora Web"]
    Operator["Community Operator"] --> Web
    Web --> API["Fanora FastAPI"]
    Web --> Wallet["Browser Wallet"]
    API --> Models["LLM / Image Model"]
    API --> Bee["COS"]
    API --> Pinata["Pinata IPFS"]
    API --> PG[("PostgreSQL")]
    API --> Monad["Monad Testnet"]
    Wallet --> Monad
```

The browser is responsible for the user's signature and interaction; the server is responsible for sessions, business facts, model orchestration, and the operator's on-chain transactions. Server-side keys are never sent to the browser.

## 3. Layered Architecture

```mermaid
flowchart TB
    subgraph Presentation["Presentation Layer"]
        Pages["Next.js App Router Pages"]
        Components["Community / NFT / Membership Components"]
        Web3["RainbowKit / wagmi / viem"]
    end

    subgraph Transport["Interface Layer"]
        Routes["FastAPI Routes"]
        Schemas["Pydantic Request / Response"]
        Auth["Session / Role Dependencies"]
    end

    subgraph Intelligence["Intelligence Orchestration Layer"]
        Studio["NFT Studio LangGraph"]
        Profile["Fan Profile Agent"]
        Review["Content Review Agent"]
        Creation["NFT Creation / Upload Analysis"]
    end

    subgraph Domain["Deterministic Domain Layer"]
        Membership["Membership Service"]
        Community["Community / Task Service"]
        Fan["FAN Ledger / Level Sync"]
        Forge["Memory Forge Service"]
        NFT["NFT Publish / Purchase Service"]
    end

    subgraph Integration["Adapter Layer"]
        BeeAdapter["COS Adapter"]
        PinataAdapter["Pinata Adapter"]
        MonadAdapter["Monad / Contract Adapters"]
        LLMService["LLM Service"]
    end

    subgraph Persistence["Persistence Layer"]
        SQLModel["SQLModel Models / Repositories"]
        Alembic["Alembic Migrations"]
        Checkpoint["LangGraph Checkpoint"]
    end

    Presentation --> Transport
    Transport --> Intelligence
    Transport --> Domain
    Intelligence --> Domain
    Intelligence --> Integration
    Domain --> Integration
    Domain --> Persistence
    Intelligence --> Checkpoint
```

### Layering Constraints

- A route only handles HTTP, authentication, schema, and error mapping — it never carries asset rules.
- An Agent node can read State, call the LLM, and call a controlled tool, but cannot directly modify FAN or send a contract transaction.
- A domain service manages transactions, idempotency, state transitions, and permissions.
- An adapter isolates vendor protocols such as COS, Pinata, Monad, and the LLM.
- SQLModel and Alembic define the migratable data facts.

## 4. Core Components

| Component | Responsibility |
| --- | --- |
| Next.js Web | Login, community, tasks, Gallery, Collection, NFT Studio, and Forge UI |
| Auth / Membership | Wallet challenge, signature verification, server-side session, membership activation, and on-chain identity sync |
| Community / Tasks | Posts, replies, interactions, task claiming, content review, check-ins, and rewards |
| FAN Service | Spendable balance, lifetime accumulation, idempotent transactions, leaderboard, and level refresh |
| NFT Studio Agent | Multi-turn story state, template tools, prompt refinement, and conditional image generation |
| Memory Forge | Five-dimension analysis, strategy recommendations, success rate, FAN/Credit settlement, and Fragments |
| NFT Service | Publish validation, IPFS pinning, ERC-1155 creation/minting, purchase, and refund orchestration |
| Media Adapters | COS for business images, and Pinata for permanent on-chain content |
| Contract Adapters | Read/write wrappers for the Gateway, Membership Identity, and Collectibles |

## 5. Data and Sources of Truth

```mermaid
flowchart LR
    App["Fanora Domain"] --> PG[("PostgreSQL\nBusiness Facts")]
    Agent["LangGraph Agent"] --> CP[("Checkpoint\nConversation State")]
    Media["Business Media"] --> Bee["COS\nMutable URL"]
    Final["Final NFT"] --> IPFS["Pinata IPFS\nImmutable Content"]
    Identity["Official Membership"] --> SBT["Monad ERC-721"]
    Assets["NFT / Badge"] --> Multi["Monad ERC-1155"]
```

| Data | Primary Source of Truth | Notes |
| --- | --- | --- |
| Users, wallets, sessions, roles | PostgreSQL | Basis for server-side identity and permissions |
| Community, posts, replies, tasks, check-ins | PostgreSQL | High-frequency business state |
| FAN balance, lifetime accumulation, transactions | PostgreSQL | Every increase/decrease must have an idempotent transaction |
| Agent History and creative State | PostgreSQL Checkpoint | Falls back to memory on initialization failure — suitable only for local degradation |
| Templates, reference images, AI previews | PostgreSQL + COS | The database stores structure and URLs, with the image body in COS |
| Forge Session, Analysis, Attempt, Fragment | PostgreSQL | Issuance strategy and audit facts |
| Final NFT image / metadata | Pinata IPFS | Pinned after a successful publish |
| Membership identity | Monad ERC-721 | Non-transferable SBT |
| NFT, Badge, holding relationships | Monad ERC-1155 | PostgreSQL stores the display index and business records |

## 6. Core Data Model

```mermaid
erDiagram
    USER ||--o{ WALLET : owns
    USER ||--|| USER_PROFILE : has
    USER ||--o{ USER_SESSION : authenticates
    USER ||--o| OFFICIAL_MEMBERSHIP_PAYMENT : activates
    USER ||--o{ COMMUNITY_POST : authors
    COMMUNITY_POST ||--o{ COMMUNITY_REPLY : contains
    USER ||--o{ TASK_PARTICIPATION : joins
    FAN_TASK ||--o{ TASK_PARTICIPATION : receives
    USER ||--o{ FAN_TOKEN_LEDGER : owns
    USER ||--o{ NFT_VISUAL_TEMPLATE : creates
    USER ||--o{ NFT_FORGE_SESSION : starts
    NFT_FORGE_SESSION ||--|| NFT_AI_ANALYSIS : contains
    NFT_FORGE_SESSION ||--o{ NFT_FORGE_ATTEMPT : audits
    USER ||--|| USER_FRAGMENT_BALANCE : owns
    USER ||--o{ FRAGMENT_LEDGER : has
    NFT_FORGE_SESSION ||--o| NFT_APPLICATION : publishes
    NFT_APPLICATION ||--o| NFT_METADATA_VERSION : pins
    NFT_APPLICATION ||--o| COLLECTIBLE_TOKEN_TYPE : creates
    COLLECTIBLE_TOKEN_TYPE ||--o{ COLLECTIBLE_OWNERSHIP : mints
    COLLECTIBLE_TOKEN_TYPE ||--o{ CHAIN_OPERATION : audits
```

`NftApplication` still retains the business fields and display index; the on-chain token and IPFS URI are linked through Metadata, Token Type, and Chain Operation.

## 7. Key Sequences

### 7.1 Wallet Login and Membership Activation

```mermaid
sequenceDiagram
    actor User as "User"
    participant Web as "Next.js"
    participant Auth as "Auth API"
    participant Member as "Membership Service"
    participant DB as "PostgreSQL"
    participant Chain as "Monad Gateway / SBT"

    User->>Web: "Connect Monad wallet"
    Web->>Auth: "POST /auth/challenge"
    Auth->>DB: "Save the one-time challenge"
    Auth-->>Web: "Message to be signed"
    User->>Web: "Sign with wallet"
    Web->>Auth: "POST /auth/wallet"
    Auth->>Auth: "Validate address, signature, expiry"
    Auth->>DB: "Consume challenge, create session"
    User->>Member: "POST /membership/activate-free"
    Member->>Member: "Read MEMBERSHIP_FEE_WEI and validate the Operator"
    Member->>Chain: "Activate membership and mint / associate SBT"
    Chain-->>Member: "Transaction receipt"
    Member->>DB: "Save payment and identity index"
    Member-->>Web: "Official membership activated"
```

The membership fee uses the local environment configuration as the basis for the endpoint's decision, avoiding reading the on-chain fee before every activation, which would let RPC instability amplify request latency.

### 7.2 AI NFT Co-Creation

```mermaid
sequenceDiagram
    actor Fan as "Fan"
    participant Web as "NFT Studio UI"
    participant Route as "Agent Chat API"
    participant Graph as "NFT Studio LangGraph"
    participant LLM as "LLM Service"
    participant Tool as "Template / Image Tools"
    participant Bee as "COS"
    participant CP as "Checkpoint"

    Fan->>Web: "Story + template + style + reference image"
    Web->>Route: "POST /nft/creations/agent/chat"
    Route->>Graph: "conversation_id + current inputs"
    Graph->>CP: "Load History / State"
    Graph->>LLM: "Story interview and structured work draft"
    opt "Recommend or save a template"
        Graph->>Tool: "select/save_visual_template"
    end
    Graph->>Graph: "Compare visual signature and generation conditions"
    opt "Explicit instruction / 2nd-turn first image / mature and visuals changed"
        Graph->>Tool: "generate_nft_image"
        Tool->>LLM: "Template prompt + style + reference image"
        Tool->>Bee: "Upload the generated preview"
    end
    Graph->>CP: "Save the new State"
    Graph-->>Web: "Reply, draft, image, and tool trace"
```

### 7.3 Forge and Official Publishing

```mermaid
sequenceDiagram
    actor Fan as "Fan"
    participant Web as "Publish UI"
    participant Forge as "Forge Service"
    participant DB as "PostgreSQL"
    participant NFT as "NFT Service"
    participant IPFS as "Pinata IPFS"
    participant Chain as "Monad ERC-1155"

    Web->>Forge: "POST /nft/forge/analyze"
    Forge->>Forge: "Five-dimension scoring and issuance recommendation"
    Forge->>DB: "Save the ANALYZED session"
    Forge-->>Web: "RareScore, quantity, price, mode"
    Fan->>Web: "Confirm issuance"
    Web->>Forge: "POST /forge/{id}/start + idempotency_key"
    Forge->>DB: "Lock the session, deduct FAN / Credit"
    Forge->>Forge: "Secure random roll compared against the success rate"
    alt "Issuance fails"
        Forge->>DB: "Attempt FAILED + Fragment +1"
        Forge-->>Web: "Keep the draft, retry after adjustment"
    else "Issuance succeeds"
        Forge->>DB: "Session SUCCESS"
        Web->>NFT: "POST /nft/creations"
        NFT->>DB: "Validate ownership, status, version, fee"
        NFT->>IPFS: "Pin image + metadata"
        NFT->>Chain: "Create token type + creator mint"
        NFT->>DB: "Record URI, tokenId, transaction, and mark PUBLISHED"
        NFT-->>Web: "Work published"
    end
```

Forge's random determination never enters the smart contract; only a Session marked `SUCCESS` can proceed into the IPFS and Monad publishing path.

## 8. Forge State Machine

```mermaid
stateDiagram-v2
    [*] --> ANALYZED: "Image and story analysis complete"
    ANALYZED --> ANALYZED: "Adjust quantity, price, or mode"
    ANALYZED --> FORGING: "Confirm and settle FAN / Credit"
    FORGING --> SUCCESS: "roll <= success rate"
    FORGING --> FAILED: "roll > success rate"
    FAILED --> ANALYZED: "Retry after adjustment"
    SUCCESS --> PUBLISHED: "IPFS + ERC-1155 complete"
```

The current business outcome is only `SUCCESS` or `FAILED`; the compatibility field `perfect_rate` is fixed at `0`.

## 9. Contract Architecture

```mermaid
flowchart LR
    Gateway["FanoraMembershipGateway"] --> Identity["FanoraMembershipIdentity\nERC-721 SBT"]
    Backend["Backend Operator"] --> Gateway
    Backend --> Identity
    Backend --> Collectibles["FanoraCollectibles\nERC-1155"]
    User["User Wallet"] --> Gateway
    Collectibles --> Nft["NFT / Badge / Keepsake"]
```

| Contract | Monad Testnet Address | Primary Capability |
| --- | --- | --- |
| `FanoraMembershipGateway` | `0x5e03167C671c40e40435769E2A5a0ba0D1c22b9F` | Membership fee, activation, paymentId replay protection |
| `FanoraMembershipIdentity` | `0xeE3c3F36fF43aCB44F0F8271fbE7cdbAAcaF5c85` | Non-transferable identity, level, and URI updates |
| `FanoraCollectibles` | `0xB2ffc47D5a9407f0118e12749847821530533A84` | Type creation, supply control, minting, and URI |

In production, Admin, Treasury, Minter, URI Manager, and Pauser should be split into minimal-privilege accounts or a multisig.

## 10. Consistency and Idempotency

- `fan_token_ledger.idempotency_key` prevents a duplicate reward or charge.
- `fragment_ledger.idempotency_key` prevents a duplicate Fragment or redemption.
- Task Participation is unique per `task_id + user_id`.
- The Forge Session and Attempt store status, cost, probability, roll, seed hash/reveal, and the rule version.
- `NftApplication.forge_session_id` is unique, preventing the same successful result from being published twice.
- Chain Operation stores external on-chain actions, facilitating confirmation, retry, and failure auditing.
- Local state is validated first, before calling an external system; an external failure never fakes a successful business state.

## 11. Failure Boundaries and Fallback

| Failure | Behavioral Boundary |
| --- | --- |
| LLM timeout or structural-validation failure | Falls back to a rule-based draft/score; the LLM is never allowed to bypass asset rules |
| Image model failure | Preserves the conversation and draft, returns the failure reason, allows a retry on the next turn |
| COS failure | Base64 is never written to the database; the preview can be temporarily displayed via a vendor URL when available |
| Pinata failure | Stops official publishing — no ERC-1155 creation/mint is sent |
| Monad RPC / transaction failure | The on-chain operation is never marked successful; the purchase path executes the corresponding refund/recovery handling |
| Redis / Langfuse unavailable | Caching or observability degrades, while core PostgreSQL business continues to run |
| Checkpoint initialization failure | Falls back to memory locally; production needs the PostgreSQL Checkpoint fixed to guarantee cross-process sessions |

## 12. Security and Observability

- The challenge is consumed once; server-side sessions guard protected APIs.
- Role dependencies protect admin endpoints; the Operator's private key exists only in the backend's environment variables.
- The COS token, Pinata JWT, and LLM key never enter `NEXT_PUBLIC_*`.
- Requests carry a correlation ID, with structured logs recording the stage, status, and duration.
- Image-model logs may record the model, URL, HTTP status, and duration, but always hide the Authorization header and the Base64 body.
- Prometheus provides endpoint metrics; Langfuse is an optional LLM observability capability.
- SlowAPI provides rate limiting, and Pydantic/SQLModel provide input and persistence constraints.

## 13. Directory Structure

```text
Fanora/
├── frontend/
│   ├── app/                    # Next.js pages and routing
│   ├── components/             # Community, membership, NFT, and shared components
│   └── lib/                    # API, wallet, and UI utilities
├── backend/
│   ├── app/api/routes/         # FastAPI endpoints
│   ├── app/agents/             # LangGraph, prompts, and tools
│   ├── app/services/           # Domain rules and external-operation orchestration
│   ├── app/adapters/           # COS, Pinata, Monad, and other adapters
│   ├── app/models/             # SQLModel data models
│   ├── app/schemas/            # Pydantic input/output
│   └── alembic/                # Database migrations
├── contracts/                  # Solidity, Hardhat, and deployment scripts
├── shared/contracts/           # ABI and deployment manifests
└── docs/produce/               # Product and technical documentation
```

## 14. Directions for Expansion

- Move image generation and on-chain publishing to a queue worker, reducing long-request occupancy.
- Add template review, copyright risk warnings, and a community operations workbench.
- Version the Forge rules and provide a public verification page.
- Isolate templates, tasks, FAN rules, and Operator permissions per community for multi-community support.
- Add a secondary market or an open protocol interface, while keeping the identity, points, and asset source-of-truth boundaries unchanged.
