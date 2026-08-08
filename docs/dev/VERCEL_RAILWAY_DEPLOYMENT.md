# Fanora Vercel + Railway Deployment Guide

> Scope: `frontend/` deployed to Vercel, `backend/` deployed to Railway, database using Railway PostgreSQL.

## 1. Deployment Order

1. Deploy the Railway backend first, and obtain the backend's public domain.
2. Then deploy the Vercel frontend, pointing `NEXT_PUBLIC_API_URL` at Railway.
3. Go back to Railway, and add the official Vercel domain to `FRONTEND_ORIGINS`.
4. Verify the health check, wallet login, membership levels, tasks, and NFT image display.

The reason for this order is that the frontend build needs a fixed backend API address, while the backend's CORS also needs to know the official frontend domain.

## 2. Railway Backend

### 2.1 Create the Service

After creating a new Project on Railway, import the current repository from GitHub.

Service configuration:

```text
Root Directory: backend
Builder: Dockerfile
Dockerfile Path: Dockerfile
Healthcheck Path: /api/v1/health
```

The `backend/railway.toml` file in the repository already declares the Dockerfile, health check, and failure restart policy. Railway injects `PORT`, and the container's entrypoint script automatically makes Uvicorn use that port.

### 2.2 Add PostgreSQL

Add PostgreSQL within the same Railway Project, then set on the backend service:

```dotenv
DATABASE_URL=${{Postgres.DATABASE_URL}}
```

The backend automatically normalizes Railway's typical `postgres://` or `postgresql://` into `postgresql+psycopg://`, as used by the SQLAlchemy async driver.

### 2.3 Minimum Backend Environment Variables

```dotenv
ENVIRONMENT=production
DEBUG=false
AUTO_CREATE_SCHEMA=false
RUN_MIGRATIONS=true
MIGRATION_MAX_ATTEMPTS=12
MIGRATION_RETRY_DELAY_SECONDS=5
DATABASE_URL=${{Postgres.DATABASE_URL}}
INTERNAL_API_KEY=<generate with openssl rand -hex 32>

# For the first deployment, you can fill in a local or temporary domain first, and replace it once the official Vercel domain is available
FRONTEND_ORIGINS=http://localhost:3000
FRONTEND_ORIGIN_REGEX=

# AI capabilities; if left blank, some Agents will fall back, without affecting API startup
OPENAI_API_KEY=
OPENAI_BASE_URL=
OPENAI_MODEL=
OPENAI_FALLBACK_MODELS=
OPENAI_IMAGE_MODEL=gpt-image-2

# For the first launch, it's recommended to disable real on-chain writes first, and enable them after verifying the basic flow
CHAIN_WRITES_ENABLED=false
MONAD_RPC_URL=https://testnet-rpc.monad.xyz
MONAD_CHAIN_ID=10143
MEMBERSHIP_PAYMENT_CONTRACT_ADDRESS=
MEMBERSHIP_IDENTITY_CONTRACT_ADDRESS=
COLLECTIBLES_CONTRACT_ADDRESS=
PINATA_JWT=
```

Before enabling real on-chain writes, fill in the contract addresses, Pinata JWT, and each role's operations wallet private key.

### 2.4 Backend Verification

After a successful deployment, access:

```bash
curl -fsS https://<railway-domain>/api/v1/health
curl -fsS https://<railway-domain>/api/v1/membership-levels
```

The health endpoint should return `healthy`, and the membership levels endpoint should return the default level data. The Railway logs should show migration and database initialization completing.

## 3. Vercel Frontend

### 3.1 Create the Project

Import the same GitHub repository into Vercel.

Project configuration:

```text
Framework Preset: Next.js
Root Directory: frontend
Install Command: npm ci
Build Command: npm run build
Output Directory: .next
Node.js: 20.x or a newer LTS
```

The `frontend/vercel.json` file in the repository already declares Next.js, `npm ci`, and the build command; `frontend/package.json` also declares Node 20.11+.

### 3.2 Frontend Environment Variables

Configure the following in Vercel Project Settings -> Environment Variables:

```dotenv
NEXT_PUBLIC_APP_NAME=Fanora Protocol
NEXT_PUBLIC_APP_URL=https://<vercel-production-domain>
NEXT_PUBLIC_API_URL=https://<railway-domain>/api/v1
NEXT_PUBLIC_WALLETCONNECT_PROJECT_ID=<WalletConnect Cloud Project ID>

NEXT_PUBLIC_MONAD_TESTNET_RPC_URL=https://testnet-rpc.monad.xyz
NEXT_PUBLIC_MONAD_RPC_URL=https://rpc.monad.xyz
NEXT_PUBLIC_MEMBERSHIP_PAYMENT_CONTRACT_ADDRESS_MONAD_TESTNET=<Gateway contract address>
NEXT_PUBLIC_MEMBERSHIP_IDENTITY_CONTRACT_ADDRESS_MONAD_TESTNET=<Identity contract address>
NEXT_PUBLIC_COLLECTIBLES_CONTRACT_ADDRESS_MONAD_TESTNET=<Collectibles contract address>
```

All `NEXT_PUBLIC_` variables end up in the browser — they may only contain public configuration, never private keys, server-side keys, the Pinata JWT, or a database address.

### 3.3 Vercel Build Verification

First run locally in `frontend/`:

```bash
npm ci
npm run typecheck
npm run build
```

Once Vercel's first deployment succeeds, open the production domain and check the homepage, the wallet button, and modules that need backend data.

## 4. Backfilling CORS

Once you have the official Vercel domain, go back to the Railway backend service and update CORS to the official domain:

```dotenv
FRONTEND_ORIGINS=https://<vercel-production-domain>
```

If Vercel Preview Deployments also need access to the backend, you can additionally configure a regex:

```dotenv
FRONTEND_ORIGIN_REGEX=https://fanora-git-.*-<vercel-team-or-user>\.vercel\.app
```

The production primary domain still goes in `FRONTEND_ORIGINS`, while preview domains are allowed via `FRONTEND_ORIGIN_REGEX`.

## 5. Launch Checklist

- Railway's `/api/v1/health` returns `healthy`.
- Vercel's `NEXT_PUBLIC_API_URL` ends with `/api/v1`, with no extra trailing slash.
- Railway's `FRONTEND_ORIGINS` includes the official Vercel domain.
- The Vercel build log has no TypeScript, ESLint, or image domain errors.
- No CORS errors appear in the browser's Network panel.
- Wallet login can complete the challenge, signature, and session restoration.
- Membership levels, community tasks, the personal homepage, and NFT images all load correctly.
- Before enabling real on-chain writes, confirm the contract addresses, Pinata JWT, operations wallet private keys, and testnet RPC are all configured.

## 6. Frequently Asked Questions

### Frontend requests are blocked by CORS

Confirm on Railway:

```dotenv
FRONTEND_ORIGINS=https://<the Vercel domain currently open>
```

If you're opening a Vercel preview domain, you also need to configure `FRONTEND_ORIGIN_REGEX` or temporarily add that preview domain to `FRONTEND_ORIGINS`.

### The Vercel page is calling localhost

Confirm the following is configured in Vercel:

```dotenv
NEXT_PUBLIC_API_URL=https://<railway-domain>/api/v1
```

After changing an environment variable, you need to redeploy the frontend once.

### The database is unhealthy after Railway starts

Confirm the backend service is bound to PostgreSQL, and that:

```dotenv
DATABASE_URL=${{Postgres.DATABASE_URL}}
AUTO_CREATE_SCHEMA=false
RUN_MIGRATIONS=true
```

Check the Railway logs for the Alembic error following `Applying Fanora database migrations`.

### Images don't display on Vercel

Currently, `/ipfs/**` images from `gateway.pinata.cloud`, `*.mypinata.cloud`, and `ipfs.io` are allowed. If the backend switches to a new CDN or a custom gateway, you need to add it to `images.remotePatterns` in `frontend/next.config.mjs` at the same time.

## 7. Official Documentation Links

- Vercel Project Configuration: https://vercel.com/docs/project-configuration
- Vercel Environment Variables: https://vercel.com/docs/environment-variables
- Railway Configuration as Code: https://docs.railway.com/reference/config-as-code
- Railway Variables: https://docs.railway.com/reference/variables
