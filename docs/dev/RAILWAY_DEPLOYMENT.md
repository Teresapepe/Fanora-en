# Fanora Backend Railway Deployment

> Scope: the `backend/` Docker service, Railway PostgreSQL, with the new database starting from the Fanora V1 baseline.

## 1. Deployment Conclusion

- Railway builds using `backend/Dockerfile`.
- The container reads the `PORT` injected by Railway, defaulting to `8000` locally.
- `alembic upgrade head` runs before the container starts; migrations retry according to `MIGRATION_MAX_ATTEMPTS`, and the API will not start if they ultimately fail.
- Railway's `postgres://` or `postgresql://` is automatically normalized to `postgresql+psycopg://`.
- The health check is `/api/v1/health`.
- In production, set `AUTO_CREATE_SCHEMA=false`, with the schema managed solely by Alembic.

## 2. Railway Service Configuration

When creating the service, set the Root Directory to:

```text
backend
```

Add Railway PostgreSQL, and have the backend reference the database variable:

```dotenv
DATABASE_URL=${{Postgres.DATABASE_URL}}
```

The `backend/railway.toml` file in the repository already declares the Dockerfile, health check, and failure restart policy.

## 3. Minimum Environment Variables

```dotenv
ENVIRONMENT=production
DEBUG=false
AUTO_CREATE_SCHEMA=false
RUN_MIGRATIONS=true
MIGRATION_MAX_ATTEMPTS=12
MIGRATION_RETRY_DELAY_SECONDS=5
FRONTEND_ORIGINS=https://your-frontend.example
INTERNAL_API_KEY=<a random value of at least 32 bytes>
DATABASE_URL=${{Postgres.DATABASE_URL}}

OPENAI_API_KEY=
OPENAI_BASE_URL=
OPENAI_MODEL=
OPENAI_FALLBACK_MODELS=
OPENAI_IMAGE_MODEL=gpt-image-2

CHAIN_WRITES_ENABLED=false
```

When first only verifying the API, database, and Agent fallback, it's recommended to keep `CHAIN_WRITES_ENABLED=false`. Before enabling real Monad writes, configure the contract addresses, Pinata JWT, and minimal-privilege operations wallets.

## 4. The V1 Alembic Baseline

On a new Railway PostgreSQL instance, run:

```bash
alembic upgrade head
```

Current head:

```text
20260723_v1
```

The V1 migration creates the final schema and, in PostgreSQL, creates a membership-level trigger based on `fan_token_lifetime_earned`. After the application starts, it idempotently backfills the official community, default posts, tasks, membership levels, and the FAN rules currently in business use.

### Marking an Existing Database as V1

Do not stamp directly without first checking the schema. An existing database must be backed up first, and you must confirm its structure is already equivalent to the old `20260723_0030`:

```bash
alembic stamp 20260723_v1
```

The old migrations are preserved under `backend/alembic/legacy_versions/`. If the database has not yet reached the old head, complete the old migrations with the pre-release code first, then upgrade the code and stamp V1.

## 5. Deployment Verification

```bash
curl -fsS https://<railway-domain>/api/v1/health
curl -fsS https://<railway-domain>/api/v1/membership-levels
```

Expected: the health endpoint returns `healthy`, and the membership levels endpoint returns 7 default levels. The Railway logs should show, in sequence:

```text
Applying Fanora database migrations
database_initialized
```

## 6. Pre-Launch Security Checklist

- Never commit the database password, OpenAI Key, Pinata JWT, or operations wallet private keys.
- `FRONTEND_ORIGINS` should only contain the real frontend domain.
- On-chain writing wallets are split by role and never reuse the contract deployment admin.
- Before first enabling real on-chain writes, complete verification of publishing, purchasing, task NFTs, and failure retry on staging.
