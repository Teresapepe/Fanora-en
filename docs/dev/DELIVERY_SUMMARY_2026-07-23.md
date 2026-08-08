# Fanora 2026-07-23 Delivery Summary

This document reflects the current code, Monad Testnet configuration, and actual local run results, and replaces the 2026-07-21 summary as the current entry point for project status. The historical summary is preserved as-is and is not rewritten to reflect today's facts.

## 1. Currently Delivered

### Wallet, Session, and Official Membership

- The frontend now only uses RainbowKit, wagmi, and viem to connect external wallets such as MetaMask and WalletConnect.
- Login creates a session via a one-time challenge, wallet signature, and `POST /api/v1/auth/wallet`; Fanora never generates or exports a user's private key.
- The Gateway membership fee is determined by the on-chain `membershipFee`; the frontend uses dynamic copy such as "pay the membership fee to officially join," and no longer hardcodes 1 MON as a product fact.
- The backend activates official membership after verifying the sending wallet, contract address, amount, event, chain ID, transaction status, and confirmation count.

### FAN, Levels, and Membership Card

- `fan_token_balance` represents spendable FAN, while `fan_token_lifetime_earned` represents a lifetime growth value that only accumulates positive rewards.
- Membership level is determined by lifetime accumulated FAN and can only go up, never down; spending FAN to publish or purchase an NFT does not lower an existing level.
- Official members can create or sync a unique ERC-721 SBT identity; level changes update the levelId and metadata of the same tokenId.
- `/collection` supports membership card generation, refresh, metadata, transaction status, and a MonadVision link.

### Fan NFT Marketplace

- `/collections` provides a public NFT plaza, theme filtering, creator info, price, remaining supply, and likes.
- `/collections/create` allows official members to publish limited-edition fan NFTs; the backend validates the image, fields, FAN balance, price, and supply.
- After a successful publish, the image and metadata are pinned to Pinata, a `FAN_LIMITED_NFT` ERC-1155 token type is created, and a default 100 FAN publishing fee is deducted.
- `/item/[id]` provides details, story image, public attributes, minting records, likes, favorites, and FAN purchase.
- After a successful purchase, FAN is deducted from the buyer, the creator receives FAN, and the backend mints an ERC-1155 to the buyer; the per-wallet cap is 1.
- `/collection/[id]` displays a creator's collection; personal collectibles can be set as an avatar.

### Contracts and Deployment

- `FanoraMembershipGateway`, `FanoraMembershipIdentity`, and `FanoraCollectibles` have been deployed to Monad Testnet.
- The ABI, contract addresses, and public deployment manifest are synced by scripts to `shared/contracts`, the frontend, and the backend configuration.
- All 19 current Hardhat tests pass, covering the dynamic fee, SBT, membership card URI refresh, operationId, supply, per-wallet cap, time window, claimKey, transfer policy, pausing, and metadata freezing.

## 2. Local Run Evidence from 2026-07-23

- Next.js 15.5.20 started successfully at `http://localhost:3000`.
- FastAPI 0.2.0 started successfully at `http://127.0.0.1:8000`, with the real database able to read membership levels, tasks, community content, and the NFT marketplace.
- The homepage title is `Fanora Protocol | Proof of Fandom`, with main content rendering normally; the video sound button correctly toggles between "turn on video sound" and "turn off video sound."
- The NFT plaza title is `Fan NFT Plaza | Fanora`, with actually published NFTs loading; the "Story" category can be switched to active state and shows the corresponding empty result.
- No framework error overlay appeared on any page; the dev console showed Next.js image aspect-ratio/LCP hints and a Lit dev-mode notice, but no runtime errors that blocked interaction.

## 3. Verification Results

| Scope | Result | Notes |
| --- | --- | --- |
| Frontend TypeScript | Passed | `npm run typecheck` |
| Frontend ESLint | Passed with 4 warnings | Hook dependency and `<img>` optimization hints |
| Frontend specific tests | Passed | All configured tests passed; an additional 14 bytes32 and collection/profile tests also passed |
| Frontend production build | Passed | Next.js generated 16 page routes, with the same 4 ESLint warnings remaining |
| Backend Pytest | 21 passed, 16 setup errors | The new test database seed depends on `resources/` images excluded by `.gitignore`; currently missing `Eason-Concert-Horizontal-01-2-3c-2048x1025.webp` |
| Backend core specific tests | 21 passed | Fan Profile, lifetime FAN, dynamic fee idempotency, migrations, Monad Adapter, NFT service, and timeout configuration |
| Backend Ruff | Passed | `uv run ruff check .` |
| Backend Pyright | 4 errors | Check-in response type, two optional dependency imports, and community image URL return type |
| Contract tests | 19 passed | Full Hardhat test suite passed |

## 4. Currently Known Issues

1. `backend/app/services/product_seed.py` reads seed images from the Git-ignored `resources/` directory. On a fresh clone or without the local assets, test database initialization raises a `FileNotFoundError`; this should be fixed by committing redistributable seed assets, using already-committed frontend public assets, or providing a deterministic fallback for missing assets.
2. Several homepage images show Next.js aspect-ratio warnings, and the NFT marketplace's above-the-fold image shows an LCP priority warning.
3. On-chain writes currently mostly wait for confirmation within the HTTP request; background retries, chain-reorg handling, persistent event listening, and full reconciliation are not yet complete.
4. The frontend closed loop for claiming task-limited Badges and concert commemorative card eligibility is not yet complete.
5. Original fan NFT images can still be stored as Base64 in PostgreSQL; production should migrate to dedicated object storage with added quotas, scanning, and cleanup.
6. Testnet operations roles still need to be split into minimal-privilege accounts, with admin permissions migrated to a multisig.

## 5. Next-Phase Recommendations

Prioritize fixing the reproducible seed-asset issue in fresh environments and restoring the full backend test suite, then complete on-chain background retry/reconciliation and task Badge claiming. After that, address NFT marketplace governance, object storage, and the production permission split.
