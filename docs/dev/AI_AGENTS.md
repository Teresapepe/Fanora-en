# Fanora AI Agents

> Last updated: 2026-07-23
> Code directory: `backend/app/agents`
> Applicable baseline: Fanora V1

## 1. Operating Boundaries and Source of Truth

Fanora currently has three LangGraph Agents:

| Agent | Code | Primary Purpose | Directly modifies FAN or writes on-chain? |
| --- | --- | --- | --- |
| Fan Profile Agent | `backend/app/agents/fan_profile.py` | Reads verified behavior, generates profile, score, explanation, and task recommendations | No |
| Content Review Agent | `backend/app/agents/content_review.py` | Determines whether community posts and task submissions are relevant, genuine, and not spam | No |
| Fan NFT Draft Agent | `backend/app/agents/nft_creation.py` | Generates editable metadata, image prompts, and an optional NFT image | No |

Agents only output structured analysis, review conclusions, or drafts. The following facts are always determined by the deterministic backend or on-chain receipts:

- FAN issuance, spending, balance, and lifetime accumulation.
- Task status, reward idempotency, and persisted review records.
- Membership level and official membership permissions.
- Pinata upload results, CID, and metadata version.
- Monad transaction submission, confirmation, token id, and asset ownership.

Operating principles:

- When the model is unavailable, there must be a deterministic fallback — core pages must never wait indefinitely.
- The frontend's "AI is processing" only means the request has not yet completed; it must never fake a review, IPFS upload, or on-chain success.
- Exceptions from the LLM, image model, Langfuse, Pinata, or RPC must be converted into a displayable error, and must release any page interaction lock.

## 2. Fan Profile Agent

### 2.1 Entry Points

```http
GET /api/v1/profile/me
GET /api/v1/profile/users/{user_id}
POST /api/v1/agent/fan-profile/analyze
```

### 2.2 Workflow

```text
prepare_data
  → calculate_scores
  → classify_fan
  → enrich_with_llm
  → recommend_tasks
  → persist_result
```

Data sources include FAN, tasks, check-ins, posts, replies, review records, on-chain actions, collectibles, and currently available tasks. The rule node computes `activity`, `loyalty`, `influence`, `contribution`, and `total`; the LLM only improves the summary and Badge draft wording — it does not change the rule-based scores.

Persistence:

- Every full analysis is written to `fan_profile_runs`.
- `user_profiles.fan_type` is updated in sync.
- The public profile page prioritizes reading the most recently persisted profile; when there's no history, it falls back to a quick rule-based profile, so a visitor opening the page does not repeatedly trigger LLM calls.

Fallback:

- When the LLM is not configured or the model call fails, the rule-based score, rule-based classification, and rule-based summary are returned.
- Fallback results are explicitly marked via `analysis_source` and `degraded`.

## 3. Community Post Review and Quest Task Determination

### 3.1 The Two Business Flows Must Stay Separate

| Scenario | Call Chain | Purpose | Issues task reward? |
| --- | --- | --- | --- |
| Community post/reply | `community.py` → `community_moderation.py` | Determines whether content is allowed into the community | No |
| Claimed task submission | `task_completion.py` → `content_review_agent` | Determines whether content genuinely participates in the specified task | Yes, issued by the service after approval |

Both business flows reuse the review graph, but their input context, minimum length, and side effects differ. Community posting must not lower its review standard just because a user hasn't claimed a task; task determination must also not treat literary flair, expertise, or lengthy writing as a completion condition.

### 3.2 Workflow

```text
normalize_content
  → deterministic_checks
  → llm_review
  → validate_decision
```

Supported task types:

- `content_publish`
- `post_reply`
- `page_action`

Community post types:

- `post`
- `reply`

### 3.3 Review Principles

Should pass:

- Content relevant to the community or task topic, reflecting genuine participation, opinion, feeling, or fan interaction.
- Short, plain, emotional, linguistically simple, or slightly AI-sounding expression.
- Content using common fan phrasing, or wording similar to other users, that genuinely responds to the current topic.

Only reject when:

- Content is clearly irrelevant.
- Content is a large amount of meaningless characters, placeholder text, or low-information repetition.
- Content is copy-pasted material unrelated to the current topic.
- Content triggers advertising, spam, traffic-driving, or basic safety rules.
- Content is obviously generated only to farm the task, with no topic-participation information.

Review signals include the required tag, effective length after stripping URLs/Markdown, repeated characters, spam words, topic keywords, and semantic topic. A missing tag is only a weak signal; `quality_score` is used for auditing and observation — it is not a literary-quality score and cannot alone determine rejection.

### 3.4 Outcomes and Side Effects

| Decision | Business meaning |
| --- | --- |
| `approved` | Community content can be published; the task service may proceed with the idempotent reward |
| `rejected` | No publishing or reward, and an editable reason is returned |
| `manual_review` | No reward yet, preserving the semantics of a pending manual confirmation |

Task reviews are written to `task_content_reviews`, storing the decision, quality score, signals, reasons, source, model id, rule/prompt version, and degraded flag. The Agent does not directly modify `task_participations`, nor does it call the FAN/NFT services.

### 3.5 HTTP and Frontend Conventions

- Review rejection uses HTTP `422`, with `detail` returning a user-facing reason.
- FastAPI request validation may return `detail[]` or `errors[]`; the frontend's `apiErrorMessage()` uniformly converts these into multi-line text.
- `GlobalProcessModal` is shown while posting or replying.
- After success or failure, the body scroll lock, `cursor-wait`, and full-screen pointer events must all be released.
- Errors uniformly use `GlobalInfoModal`; the original page background is preserved, without a background blur.

## 4. Fan NFT Draft Agent

### 4.1 Entry Point and Workflow

```http
POST /api/v1/nft/creations/ai-draft
```

```text
prepare_brief
  → draft_metadata
  → generate_image
```

Input:

- `theme`
- `story`
- `visual_style`
- `preferred_name`
- `reference_notes`
- `reference_image_data_url`: optional PNG/JPEG/WebP reference image
- `generate_image`

Output: name, description, image prompt, suggested attributes, an optional Base64 image, plus metadata/image source and degraded status.

### 4.2 Image Model

- When there's no reference image, the image generation endpoint is called.
- When there's a reference image, the image editing endpoint is called, using `input_fidelity=high`.
- The actual model used is determined by `OPENAI_IMAGE_MODEL`, and does not reuse `OPENAI_MODEL`.
- An image failure does not affect the metadata draft; users can still upload their own NFT image.

### 4.3 Frontend Confirmation Boundary

- "The Agent is generating an editable metadata draft and NFT image…" is shown directly below the AI button.
- After the image is generated, the user must click to accept the generated result before it becomes the official NFT image.
- The Agent does not fill in or modify price, mint quantity, or copyright confirmation.
- The Agent does not deduct FAN, does not upload to Pinata, does not create an ERC-1155 token type, and never claims that publishing has already happened.

## 5. Model Configuration

```dotenv
OPENAI_API_KEY=
OPENAI_BASE_URL=
OPENAI_MODEL=
OPENAI_FALLBACK_MODELS=
OPENAI_IMAGE_MODEL=gpt-image-2
OPENAI_IMAGE_SIZE=1024x1024
IMAGE_GENERATION_TIMEOUT_SECONDS=90
LLM_TEMPERATURE=0.2
LLM_MAX_TOKENS=1200
LLM_MAX_RETRIES=3
LLM_TOTAL_TIMEOUT_SECONDS=60
```

- `OPENAI_MODEL` / `OPENAI_FALLBACK_MODELS`: profile narrative, review structured output, and metadata copy.
- `OPENAI_IMAGE_MODEL`: NFT image generation or reference image editing.
- `OPENAI_BASE_URL`: official OpenAI or a compatible service; you must confirm the service supports the configured text and image endpoints.
- `OPENAI_API_KEY` must not be committed to Git; the backend must be restarted after configuration changes.

## 6. Database and the V1 Migration

| Table | Purpose |
| --- | --- |
| `fan_profile_runs` | Fan profile input, output, and source |
| `task_content_reviews` | Community/task review audit data |
| `task_nft_rewards` | Task NFT reward status and idempotency records |

The new database uses:

```text
backend/alembic/versions/20260723_v1_baseline.py
```

The 30 migrations preceding V1 are preserved under `backend/alembic/legacy_versions/`, used only for auditing and adopting existing databases — they do not participate in `upgrade head` for a new Railway database. See [RAILWAY_DEPLOYMENT.md](./RAILWAY_DEPLOYMENT.md) for deployment instructions.

## 7. Observability and Troubleshooting

Check these structured logs first:

- `content_review_llm_fallback`: the text model failed, and review fell back to rule-based review.
- `fan_nft_metadata_draft_fallback`: the metadata model failed, and the draft fell back to a rule-based draft.
- `fan_nft_image_generation_failed`: image generation or reference image editing failed.
- `request_validation_failed`: the request body did not match the FastAPI schema, HTTP 422.
- `langfuse_callback_unavailable`: affects observability only, and should not block business requests.

Recommended order: confirm the HTTP status and response body → check the model configuration → check `source/degraded` → check the database review record → finally check Pinata or on-chain side effects.

## 8. Verification Commands

```bash
cd backend
./.venv/bin/python -m pytest tests/test_content_review.py tests/test_community_tasks.py tests/test_nft.py -q
./.venv/bin/python -m pyright app/agents app/services/llm app/services/task_completion.py
./.venv/bin/python -m ruff check app/agents app/services/llm app/services/task_completion.py

cd ../frontend
npm run test:community
npm run test:api-error
npm run typecheck
```

## 9. Follow-Up Recommendations

- Build a fixed Quest review evaluation set, covering genuine fan content, missing tags, low-effort padding, off-topic content, and suspicious templated text.
- Add a dashboard for model call cost, latency, and fallback rate.
- Wire `manual_review` into the operations backend.
- Move task NFT minting to a background queue, adding retries, chain-reorg reconciliation, and failure compensation.
