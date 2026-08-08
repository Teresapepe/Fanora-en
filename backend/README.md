# Fanora Backend

The Fanora backend uses FastAPI + LangGraph, and is responsible for the unified identity interface, task verification, points and levels, fan profiles, Badge drafts, and controlled on-chain writes.

This module has integrated the production-ready foundation of `wassim249/fastapi-langgraph-agent-production-ready-template`, replacing the original template's chatbot domain with Fanora's fan identity domain. See [THIRD_PARTY_NOTICES.md](THIRD_PARTY_NOTICES.md) for license details.

## Capabilities Integrated

- Environment-based Pydantic Settings configuration.
- Structured logging with request correlation IDs.
- SlowAPI rate limiting.
- Prometheus metrics and an optional Grafana environment.
- Valkey/Redis caching, falling back to an in-process cache when the connection fails.
- SQLModel async database interface with Alembic migrations.
- Optional PostgreSQL LangGraph checkpointing.
- OpenAI and OpenAI-compatible third-party model interfaces.
- Model retries, fallback, total timeout, and structured output.
- Docker, Docker Compose, uv, and GitHub Actions CI.

## Explicitly Not Carried Over

- The generic chatbot interface and chat thread model.
- The email/password registration system.
- Automatic Agent session naming.
- mem0 long-term conversation memory.
- Letting LangGraph participate in backend permissions and operations management.

Fanora's LangGraph interface is only responsible for fan profiling, identity score explanations, fan task recommendations, and Badge metadata drafts. Points, permissions, task publishing, auditing, and contract transactions all remain under the control of deterministic business modules.

## Project Structure

```text
app/
├── api/              # HTTP routes
├── agents/           # Fanora LangGraph workflows
├── adapters/         # Adapters for external systems such as Monad, Pinata
├── core/             # Configuration, database, cache, logging, rate limiting, metrics
├── models/           # SQLModel data models
├── repositories/     # Persistence interfaces and implementations
├── schemas/          # Structured input and output
└── services/         # LLM and unified identity interfaces
alembic/              # Database migrations
grafana/              # Grafana provisioning
prometheus/           # Prometheus configuration
```

The new database starts from the single file `alembic/versions/20260723_v1_baseline.py`; historical migrations prior to V1 are preserved under `alembic/legacy_versions/`. For Railway backend deployment steps, see [`../docs/RAILWAY_DEPLOYMENT.md`](../docs/RAILWAY_DEPLOYMENT.md); for a combined frontend-on-Vercel + backend-on-Railway launch, see [`../docs/VERCEL_RAILWAY_DEPLOYMENT.md`](../docs/VERCEL_RAILWAY_DEPLOYMENT.md).

## Local Setup

Python 3.13 and uv are recommended:

```bash
curl -LsSf https://astral.sh/uv/install.sh | sh
cp .env.example .env
make install
make migrate
make dev
```

Access points:

- API docs: `http://localhost:8000/docs`
- Health check: `http://localhost:8000/api/v1/health`
- Prometheus metrics: `http://localhost:8000/metrics`

If a model API has not yet been configured, the fan profiling workflow will fall back to deterministic rule-based results, without affecting startup or testing.

## Docker Setup

To start only a local PostgreSQL instance while continuing to run FastAPI with native commands:

```bash
make db-up
make migrate
make dev
```

The local database connection address is:

```env
DATABASE_URL=postgresql+psycopg://fanora:fanora-local-password@127.0.0.1:5432/fanora
```

It's recommended to place this address in an `.env.local` file that is not committed to Git. Use `make db-down` to stop the database, and `make db-status` to check its status. After deleting `.env.local`, the backend will fall back to reading the Railway or other remote database connection from `.env`.

To start the full Docker development environment, including FastAPI, PostgreSQL, and Valkey:

```bash
cp .env.example .env
make docker-up
```

To start the full observability stack:

```bash
make stack-up
```

Grafana uses `http://localhost:3001`, to avoid conflicting with Next.js's `3000` port.

## Agent Interface

```http
POST /api/v1/agent/fan-profile/analyze
```

This can be called directly in a development environment where `INTERNAL_API_KEY` has not been configured. It must be configured in production and passed via the `X-Internal-API-Key` request header; once unified identity login is fully in place, this temporary protection will be replaced by user session permissions.

Example request:

```json
{
  "wallet_address": "0x0000000000000000000000000000000000000001",
  "community_id": "fanora",
  "fan_token_balance": 600,
  "completed_tasks": 8,
  "active_days": 15,
  "referrals": 2,
  "onchain_actions": 5
}
```

## Third-Party Model API

Any service compatible with the OpenAI Chat Completions interface can be configured:

```env
OPENAI_API_KEY=your-key
OPENAI_BASE_URL=https://provider.example.com/v1
OPENAI_MODEL=provider/model-name
OPENAI_FALLBACK_MODELS=provider/fallback-model,provider/another-model
```

The model can only generate profile explanations and Badge drafts — it cannot directly modify points, grant permissions, or call contracts.

## Wallet Signature Login and User Profile

The frontend connects the user's wallet via RainbowKit, calls `POST /api/v1/auth/challenge` to obtain a one-time message which is signed by the current wallet, and then submits the challenge, wallet address, and signature to `POST /api/v1/auth/wallet`. The backend validates the signature, wallet address, challenge expiry, and one-time-use status.

The first successful verification automatically creates a unified user, a wallet login identity, a unique primary wallet, a user profile, and a `fan` role; subsequent verifications restore the same user. The backend only stores the wallet address — it never generates, requests, or stores the user's private key.

After logging in, use a Bearer Token to call:

- `GET /api/v1/users/me`
- `PATCH /api/v1/users/me`
- `POST /api/v1/auth/logout`
- `POST /api/v1/communities/{community_id}/join`

`GET /api/v1/membership-levels` can be called without logging in, and returns all enabled membership levels ordered by `rank`, along with the Fan Token threshold, administrative identity flags, and Badge image address, for the homepage growth module to read.

### Bulk-Uploading Membership Level Images to Pinata

After configuring `PINATA_JWT` in `backend/.env`, run:

```bash
cd backend
PYTHONPATH=. .venv/bin/python scripts/pin_membership_levels.py
```

By default, the script skips levels that already have a `badge_image_cid`, and writes the resulting CID, Pinata file ID, and image content hash back into `membership_levels` after a successful upload. After updating images, re-upload all levels with `--force`:

```bash
PYTHONPATH=. .venv/bin/python scripts/pin_membership_levels.py --force
```

If you also need to update the on-chain images for all already-minted membership identities, add `--refresh-identities`. The script generates new metadata for each member and calls `FanoraMembershipIdentity.updateIdentityMetadata()` to update the original Token ID; the Owner, membership level, and Token ID all remain unchanged:

```bash
PYTHONPATH=. .venv/bin/python scripts/pin_membership_levels.py --force --refresh-identities
```

Registered users default to a pending-membership status, and are not shown externally as "Neuro Newbie" level. After configuring the payment contract, users can call `GET /api/v1/membership/me` to obtain the current on-chain membership fee (1 MON by default), and submit the transaction hash to `POST /api/v1/membership/verify`. The backend validates the Monad chain ID, transaction success status, confirmation count, sending primary wallet, payment contract, and the `MembershipPaid` event amount, before writing to `official_membership_payments` and activating `user_profiles.is_official_member`. Check-in and task interfaces should use the `require_official_member` dependency.

Creator community creation and editing interfaces require an existing `creator` or `admin` role in the database — regular users cannot self-elevate their permissions.

## Membership Levels and Points Rules

Membership level and Fan Token rules are stored in the `membership_levels` and `fan_token_rules` tables. `membership_levels.badge_image_url` stores the frontend-accessible Badge image address. Regular members are automatically upgraded based on their Fan Token balance: Newborn (0–99), Mild Neuro (100–499), Moderate Neuro (500–1,499), Severe Neuro (1,500–3,999), Terminal (4,000–9,999), Incurable (10,000+). "Neuro Leader" is an administrative identity for admins or moderators, and is not obtained automatically through Tokens.

Fan Token rules cover registration, profile completion, daily check-in, consecutive check-ins, content interaction, event check-ins, community co-creation, invitations, and on-chain actions, and set daily/monthly caps or manual review for high-value actions. Violating content, spam harassment, and task cheating are handled through negative Token rules. A PostgreSQL trigger automatically recalculates a regular member's level whenever `user_profiles.fan_token_balance` changes.

The system uses `Fan Token` uniformly, with the symbol `FAN`, visually represented with an ETH diamond icon. `user_profiles.fan_token_balance` is the spendable balance, while `user_profiles.fan_token_lifetime_earned` is a historical growth value that only accumulates positive rewards; membership level is determined by this historical growth value and can only go up, never down. Redemptions, spending, and negative adjustments only reduce the spendable balance. The rule delta field is `fan_token_rules.token_delta`. Token configuration is stored in the `fan_token_config` table; currently `is_onchain=false` with 0 decimal precision, meaning it remains an auditable in-app Token unit rather than real ETH or an issued ERC-20. `chain_id` and `contract_address` can be added later once an on-chain Token is issued.

### Deleting Test Users

This may only be run in non-production environments. The command deletes a user's sessions, roles, profile, wallets, login identities, login challenges, profiling run records, and community memberships in foreign-key dependency order:

```bash
uv run python -m app.cli.delete_user \
  --user-id "the users.id to delete" \
  --confirm "the users.id to delete"
```

If the user owns communities, the command stops by default, to avoid also deleting other users' membership relationships. Only add this flag explicitly once you've confirmed those are also test data:

```bash
uv run python -m app.cli.delete_user \
  --user-id "the users.id to delete" \
  --confirm "the users.id to delete" \
  --delete-owned-communities
```

This tool reads the current `DATABASE_URL` — be sure to confirm it's connected to the test database before running it.
