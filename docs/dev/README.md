# Fanora Documentation Hub

> Last updated: 2026-07-23
> Current product baseline: v1.7, wallet login + official community + Agent review/profiling/NFT drafts + global FAN/lifetime level + ERC-721 membership card + ERC-1155 fan NFT + Pinata + Monad Testnet

## 1. Documentation Hierarchy

| Document | Purpose | Is it the current baseline? |
| --- | --- | --- |
| [PRODUCT_REQUIREMENTS.md](./PRODUCT_REQUIREMENTS.md) | Product scope, numbered requirements, acceptance criteria, and the MVP completion definition | Yes, source of truth for requirements |
| [ARCHITECTURE.md](./ARCHITECTURE.md) | System boundaries, data ownership, the three contracts, Pinata, deployment, and security design | Yes, source of truth for technical architecture |
| [AI_AGENTS.md](./AI_AGENTS.md) | LangGraph Agent code entry points, responsibility boundaries, model configuration, database tables, and verification commands | Yes, Agent engineering documentation |
| [MVP_ROADMAP.md](./MVP_ROADMAP.md) | Implementation phases, deliverables, and exit criteria ordered by dependency | Yes, execution order baseline |
| [DEVELOPMENT.md](./DEVELOPMENT.md) | Local startup, testing, and configuration instructions executable with the current code | Yes, development operations baseline |
| [CONTRACT_DEPLOYMENT.md](./CONTRACT_DEPLOYMENT.md) | Monad contract compilation, release, role configuration, and frontend/backend parameter sync | Yes, contract release operations guide |
| [RAILWAY_DEPLOYMENT.md](./RAILWAY_DEPLOYMENT.md) | Railway Docker, PostgreSQL, the V1 Alembic baseline, and launch checks | Yes, backend cloud deployment guide |
| [VERCEL_RAILWAY_DEPLOYMENT.md](./VERCEL_RAILWAY_DEPLOYMENT.md) | Frontend on Vercel, backend on Railway, environment variables, CORS, and integration verification | Yes, complete launch guide |
| [week3/README.md](./week3/README.md) | Week 3 initial version delivery, how to run it, real functionality, mock scope, and issue list | Yes, team demo entry point |
| [week3/DEMO_GUIDE.md](./week3/DEMO_GUIDE.md) | Demo script for wallet, community, membership card, and NFT marketplace | Yes, demo operations guide |
| [DELIVERY_SUMMARY_2026-07-23.md](./DELIVERY_SUMMARY_2026-07-23.md) | Current delivery evidence for wallet login, lifetime level, membership card, and fan NFT marketplace | Yes, current delivery evidence |
| [DELIVERY_SUMMARY_2026-07-21.md](./DELIVERY_SUMMARY_2026-07-21.md) | Summary of completed community, Fan Token, NFT, contract, and testnet release work | No, historical snapshot |
| [WEEK2_DELIVERY_SUMMARY.md](./WEEK2_DELIVERY_SUMMARY.md) | 2026-07-17 phase delivery evidence and the Known Issues at that time | No, historical snapshot |

If document content conflicts, resolve it in the following priority order:

```text
PRODUCT_REQUIREMENTS
  → ARCHITECTURE
  → MVP_ROADMAP
  → DEVELOPMENT
  → Historical phase summaries
```

## 2. Current Core Architectural Decisions

1. Fanora's MVP operates only a single fixed official community; it does not build community creation, list search, per-community points/tasks/levels/Badges, or a multi-admin system.
2. Fanora's official membership core identity uses a non-transferable ERC-721, with at most one valid identity token per primary wallet.
3. Each user has only one global Fan Token balance and one set of global level thresholds; when points reach a threshold, the level and metadata of the same ERC-721 token are updated, with the tokenId unchanged.
4. Concert commemorative cards, limited-edition fan NFTs, custom commemorative badges, and task-limited Badges use ERC-1155.
5. ERC-1155 token types constrain category, max supply, per-wallet cap, claim time window, transfer policy, and metadata freeze state on-chain.
6. NFT images and metadata are uploaded by the backend to the Pinata IPFS Platform, with the contract storing `ipfs://CID`.
7. When an official member publishes a limited-edition fan NFT, the backend validates the image, FAN balance, pricing, and supply, then pins the image and metadata directly to Pinata; this marketplace flow does not go through admin review.
8. LangGraph is only responsible for fan profiling, explanation, recommendation, and ERC-1155 metadata drafts — it does not modify points, does not decide ERC-721 level, and does not hold contract permissions.
9. The early `ProofOfFandomBadge.sol` prototype has been removed; the payment Gateway, ERC-721 identity, and ERC-1155 commemorative assets have been deployed to Monad Testnet.
10. All operations roles on the current testnet temporarily share the deployment wallet; production must split minimal-privilege accounts and migrate the admin to a multisig.

## 3. Recommended Reading Paths

### Product or Pitch

1. `PRODUCT_REQUIREMENTS.md`'s product goals, core loop, and MVP completion definition.
2. `ARCHITECTURE.md`'s system diagram, data ownership, and core business flows.
3. `MVP_ROADMAP.md`'s implementation phases and risk control.

### Development Implementation

1. `DELIVERY_SUMMARY_2026-07-23.md` to understand the current fully delivered scope and remaining work.
2. `DEVELOPMENT.md` to start the current frontend, backend, PostgreSQL, and official contracts.
3. `AI_AGENTS.md` to review LangGraph Agent responsibilities, model configuration, and test entry points.
4. `PRODUCT_REQUIREMENTS.md` to look up requirement numbers and acceptance criteria.
5. `ARCHITECTURE.md` to confirm module boundaries, the database source of truth, Pinata, and on-chain write constraints.
6. `CONTRACT_DEPLOYMENT.md` to run the testnet release and three-way configuration sync.
7. `RAILWAY_DEPLOYMENT.md` to deploy the backend and PostgreSQL.

### Understanding Historical Progress

Read `WEEK2_DELIVERY_SUMMARY.md`, but note that the single-ERC-1155-identity approach and the 2026-07-17 completion level described there only represent the state at that time.

## 4. Documentation Maintenance Rules

- New features should first get a unique requirement number and acceptance criteria added to `PRODUCT_REQUIREMENTS.md`, before updating the architecture and roadmap.
- A "completed" status must have code, test, deployment, or manual acceptance evidence — it cannot be marked `[x]` just because the documentation is written.
- When the current implementation is out of sync with the target architecture, "current prototype" and "target design" must be stated separately.
- When contract, database, or API naming changes, check the frontend, backend, deployment variables, and development notes at the same time.
- Phase summaries are historical evidence and are not rewritten to reflect current facts; new phase evidence should be added as a new, clearly dated summary.
- Do not record private keys, Pinata JWTs, database passwords, real exported keys, or other sensitive values in the documentation.
