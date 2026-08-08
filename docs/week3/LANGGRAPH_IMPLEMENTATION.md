# Fanora LangGraph and AI Quest — Initial Version

> Updated: 2026-07-23
> Status: core flows are runnable; real model, IPFS, and Monad minting depend on deployment-environment configuration

## 1. Scope of This Round

This round delivers four demonstrable paths as required:

1. A database-driven fan profile workflow.
2. AI Agent judgment for Quest content publishing, replies, and dedicated-page submissions.
3. FAN reward and ERC-1155 memorial-ticket minting orchestration once the FEAR and DREAMS quest passes review.
4. A metadata-draft and user-image generation workflow for limited-edition fan NFTs.

The Agent never holds a user's private key, never directly modifies FAN, is never responsible for permission decisions, and never calls the contract directly. It only generates structured profiles, review conclusions, or creative drafts; rewards and on-chain writes are still executed by deterministic backend services.

## 2. Fan Profile Workflow

Workflow:

```text
prepare_data
  → calculate_scores
  → classify_fan
  → enrich_with_llm
  → recommend_tasks
  → persist_result
```

### Data Sources

- Current available FAN balance.
- Number of already-rewarded quests.
- Active days formed from check-ins, posts, and replies.
- Confirmed on-chain operations and number of collectibles already owned.
- Risk signals formed from repeated content-review rejections and on-chain failures.
- Formal membership status, official-community join status, and currently eligible quests.

### Output and Storage

- Activity, loyalty, influence, contribution, and total scores, each ranging 0–100.
- Fan type, tags, risk level, and an explanatory summary.
- Only recommends quests the current user is eligible for, within a valid time window, and not yet participated in — each recommendation includes a reason.
- Every run writes to `fan_profile_runs` and updates `user_profiles.fan_type`.
- When OpenAI is unconfigured or the call fails, a reproducible rule-based result is returned, clearly labeled with its source or degraded status.

Lookup endpoint:

```http
GET /api/v1/profile/me
Authorization: Bearer <session-token>
```

The frontend `/profile` page already displays the profile score, type, summary, and recommended quests.

## 3. Quest Content Review Workflow

Workflow:

```text
normalize_content
  → deterministic_checks
  → llm_review
  → validate_decision
```

Three quest types are currently wired in:

- `content_publish`: posting quests.
- `post_reply`: quest-reply quests.
- `page_action`: dedicated-page quests like FEAR and DREAMS.

### Review Signals

- Whether the required quest tag is included.
- Effective content length after stripping Markdown and URLs.
- Repeated characters, placeholder text, low-information content, and obvious spam.
- Topical relevance to the quest's title, description, and interaction prompt.
- Basic content-safety rules.
- The model's assessment of AI-generation likelihood, a quality score, and reasoning.

### Review Outcomes

```text
approved       → the backend idempotently grants quest FAN; if an NFT reward is configured, minting orchestration begins
rejected       → no reward granted; the quest stays claimed and can be edited and resubmitted
manual_review  → no reward granted; the quest stays claimed, preserving the semantics of a pending human check
```

Every review writes to `task_content_reviews`, storing the decision, quality score, signals, reasoning, rules version, prompt version, model source, and degraded status.

Even without OpenAI configured, tag, length, spam, relevance, and safety hard rules still run. This is a genuinely usable deterministic fallback, not a faked model call; finer semantic and AI-fingerprint judgment requires a real model configuration.

## 4. FEAR and DREAMS Memorial Ticket

Page: `/community/tasks/fear-and-dreams`

Full flow:

```text
A formal member joins the community and claims the quest
  → submits a live-event memory of at least 10 characters, plus an optional image
  → AI Agent review
  → on approval, idempotently grants 500 FAN
  → creates a task_nft_rewards record
  → uploads eason-concert.webp and metadata to Pinata
  → creates or reuses an ERC-1155 token type
  → mints to the user's primary wallet
  → returns status, transaction hash, and MonadVision link
```

The memorial ticket uses a fixed asset:

```text
frontend/public/img/fanora/eason-concert.webp
```

The quest reward configuration includes a version, category, name, description, image, max supply `10000`, per-wallet limit `1`, claim window, and non-transferable policy. The idempotency key is:

```text
task-nft-mint:{task_id}:{user_id}:v{version}
```

The same task, user, and reward version only ever creates one reward record. FAN and the NFT use separate records, making it easy to show states like "points already granted, NFT pending configuration or processing."

If Pinata, the Monad contract address, or the operating wallet aren't configured, the reward record enters `WAITING_CONFIGURATION`, and the page clearly shows it's waiting on configuration — it never returns a fake transaction success.

## 5. AI Draft and Image for Limited-Edition Fan NFTs

Workflow:

```text
prepare_brief → draft_metadata → generate_image
```

Endpoint:

```http
POST /api/v1/nft/creations/ai-draft
Authorization: Bearer <session-token>
Content-Type: application/json

{
  "theme": "A sea of blue lights after the concert ends",
  "story": "Describe the fan's story and its meaning as a memento",
  "visual_style": "Cinematic collage",
  "preferred_name": "Optional name",
  "reference_notes": "Optional visual reference notes",
  "generate_image": true
}
```

Returns the name, description, image prompt, suggested attributes, and an optional Base64 image. The "AI Generate Draft and Image" option in the frontend's NFT publishing modal fills the result back into the editable form.

Boundaries:

- The Agent doesn't decide the FAN price or supply.
- The Agent never auto-deducts the publishing fee, uploads to Pinata, or publishes/mints on its own.
- The creator must review and confirm the draft before proceeding through the original publishing flow.
- When the image model isn't configured, the metadata still gets a rule-based draft, the image returns an unavailable status, and the user can upload their own image.

## 6. Deployment Configuration

### Database Migrations

After deploying a new version, run first:

```bash
cd backend
uv run alembic upgrade head
```

New databases consistently use `20260723_v1_baseline.py` to create the final schema; older migrations like `0028` are kept in `backend/alembic/legacy_versions/` as a historical audit trail.

### Model Configuration

```dotenv
OPENAI_API_KEY=
OPENAI_MODEL=gpt-5-mini
OPENAI_IMAGE_MODEL=gpt-image-2
OPENAI_IMAGE_SIZE=1024x1024
IMAGE_GENERATION_TIMEOUT_SECONDS=90
```

### Real Minting Configuration for FEAR and DREAMS

```dotenv
CHAIN_WRITES_ENABLED=true
MONAD_RPC_URL=https://testnet-rpc.monad.xyz
MONAD_CHAIN_ID=10143
COLLECTIBLES_CONTRACT_ADDRESS=
COLLECTIBLE_TYPE_MANAGER_PRIVATE_KEY=
COLLECTIBLE_MINTER_PRIVATE_KEY=
PINATA_JWT=
```

`CHAIN_WRITES_ENABLED=false` is suited for automated testing or environments that only demo database state. In production, real minting requires explicitly configuring the contract, Pinata, and a minimal-privilege operating wallet; no key may ever be committed to Git.

## 7. What's Genuinely Working, Configuration-Dependent, and Not Yet Done

### Genuinely Connected to the Database and Business Services

- Fan-profile data aggregation, scoring, recommendations, run-record storage, and user-type updates.
- Quest tag, length, spam, relevance, and safety checks, along with structured review records.
- The review outcome controls whether FAN is granted; repeated requests don't grant duplicate rewards.
- The FEAR and DREAMS standalone quest page, fixed memorial image, reward status, and idempotency records.
- The NFT metadata draft endpoint and editable frontend fill-back.

### Depends on External Configuration

- The OpenAI text model: enhances profile explanations, semantic review, and metadata copy.
- The OpenAI image model: generates a Base64 fan-NFT image draft.
- Pinata and Monad: upload the memorial-ticket asset and metadata, create the ERC-1155 type, and mint.

### Not Yet Done

- An operations review UI for `manual_review`; currently only status and audit data are kept.
- An offline evaluation set for the Agent, a cost/latency dashboard, and scheduled batch profile updates.
- An on-chain-write background queue, automatic retries, chain-reorg reconciliation, and failure compensation.
- There's no reliable way to determine from text alone whether content was AI-generated; this signal is currently just one input into the review, not a standalone rejection basis.

## 8. Verification Notes

- Backend tests cover rule-based profiling, profile graph nodes, content review, NFT drafts, Quest review, and task-NFT idempotent orchestration.
- The test environment explicitly sets `CHAIN_WRITES_ENABLED=false`, to avoid accidentally sending real on-chain transactions after reading the local `.env`.
- Frontend type checks, the production build, and FEAR and DREAMS page interactions have been verified.
- The V1 baseline has been verified to migrate to head in one step on a fresh SQLite database; Railway production should still verify migrations, seeding, and health checks on a temporary PostgreSQL or staging service.
