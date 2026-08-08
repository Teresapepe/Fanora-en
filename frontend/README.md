# Fanora Frontend

This module was reorganized from the original `xhibiter-ts` template, using Next.js, Axios, RainbowKit, wagmi, and viem.

The current frontend includes the Fanora homepage, the `/login` wallet signature login page, the `/profile` user identity management page, the `/membership/join` official membership payment page, the `/collection` personal membership card and collection page, and the fan NFT marketplace made up of `/collections`, `/collections/create`, `/item/[id]`, and `/collection/[id]`. Users choose a wallet such as MetaMask or WalletConnect via RainbowKit, and establish a Fanora session by signing a one-time challenge from the backend. Registered users default to pending-membership status; the homepage and task entry points show a dynamic membership payment entry point based on the backend's `is_official_member` flag; the payment page sends a transaction via the currently connected wallet, which is then verified on-chain by FastAPI. Profile supports managing user data and viewing the primary wallet and community identity. When no avatar has been uploaded, the frontend uses Boring Avatars to generate a stable default avatar based on the user ID.

When new components or styles are needed later, copy them as needed from the `xhibiter-ts` asset project at the repository root, rather than pulling the entire template's dependencies into `frontend`.

`public/img` only keeps assets actually referenced by the current homepage, navigation, footer, and styles; when copying new components later, also copy any images that component depends on. The popular fan tasks section uses the `nft-game/crypto_icons.png` floating asset, and the membership level section uses the `gradient_creative.jpg` background.

## Getting Started

```bash
cp .env.example .env.local
npm install
npm run dev
```

Visit `http://localhost:3000` in your browser.

Create a project in WalletConnect Cloud and configure `NEXT_PUBLIC_WALLETCONNECT_PROJECT_ID`. Wallet private keys and account backups are always managed by the user's chosen wallet app — the Fanora frontend and backend never provide private key export capability.

## Vercel Deployment

Set the Vercel project's Root Directory to `frontend`, and configure at minimum `NEXT_PUBLIC_APP_URL`, `NEXT_PUBLIC_API_URL`, and `NEXT_PUBLIC_WALLETCONNECT_PROJECT_ID` as environment variables. See [`../docs/VERCEL_RAILWAY_DEPLOYMENT.md`](../docs/VERCEL_RAILWAY_DEPLOYMENT.md) for the complete steps.

## Directory Guide

- `app/`: routes for the homepage, login, profile management, community, official membership, personal collection, and the NFT marketplace.
- `components/homes/home/`: Hero and dynamic Badge Cover Flow.
- `components/homes/common/`: protocol capabilities, Agent, workflow, and user value sections.
- `lib/web3/`: Monad network, contract addresses, and ABIs.
- `lib/api/`: Axios client and data types shared between frontend and backend.
- `components/providers/AuthProvider.tsx`: wallet challenge login, session restoration, and membership payment management.
- `components/nft/FanNftMarket.tsx`: NFT marketplace, publishing, details, creator collections, likes/favorites, and FAN purchase interactions.
- `hooks/`: wallet and contract-read hooks.
- `data/fanora.ts`: homepage display data, to be gradually replaced with backend interfaces over time.

## Quality Checks

```bash
npm run lint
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
npm run typecheck
npm run build
```
