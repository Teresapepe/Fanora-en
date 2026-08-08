# Fanora Smart Contract Compilation, Release, and Sync Guide

This document applies to Monad Testnet. The release script deploys the three contracts, configures roles and membership levels, exports the ABI, and syncs runtime parameters across the frontend and backend.

## 1. Wallet Responsibilities

- `DEPLOYER_PRIVATE_KEY`: the platform's deployment wallet private key, used only to deploy and initialize contracts — not a user's private key.
- `CONTRACT_ADMIN_ADDRESS`: the contract's top-level admin address; a multisig wallet is recommended for production.
- `TREASURY_MANAGER_ADDRESS`: the operations wallet used to change the membership fee, change the funds-receiving address, and withdraw funds.
- `IDENTITY_*_ADDRESS`: membership identity minting, level upgrade, metadata, and pause roles.
- `COLLECTIBLE_*_ADDRESS`: collectible type, minting, metadata, and pause roles.
- `MEMBERSHIP_TREASURY_ADDRESS`: the wallet address that ultimately receives withdrawn funds — not a private key.

When a user joins, payment is always confirmed by their own MetaMask; the platform never reads a user's private key.

## 2. contracts/.env Parameters

```env
MONAD_RPC_URL=https://testnet-rpc.monad.xyz
MONAD_CHAIN_ID=10143
DEPLOYER_PRIVATE_KEY=0x...
MEMBERSHIP_FEE_WEI=1000000000000000000
MEMBERSHIP_LEVEL_RANKS=1,2,3,4,5,6,100
CONTRACT_ADMIN_ADDRESS=0x...
MEMBERSHIP_TREASURY_ADDRESS=0x...
TREASURY_MANAGER_ADDRESS=0x...
GATEWAY_PAUSER_ADDRESS=0x...
IDENTITY_MINTER_ADDRESS=0x...
IDENTITY_LEVEL_MANAGER_ADDRESS=0x...
IDENTITY_URI_MANAGER_ADDRESS=0x...
IDENTITY_PAUSER_ADDRESS=0x...
COLLECTIBLE_TYPE_MANAGER_ADDRESS=0x...
COLLECTIBLE_MINTER_ADDRESS=0x...
COLLECTIBLE_URI_MANAGER_ADDRESS=0x...
COLLECTIBLE_PAUSER_ADDRESS=0x...
```

`MEMBERSHIP_FEE_WEI` defaults to 1 MON. `MEMBERSHIP_LEVEL_RANKS` must correspond to `membership_levels.rank` in the database; regular levels are currently 1–6, with 100 being the administrative level.

During testing, all role addresses can use the deployment wallet. In production, it's recommended to split admin, funds management, minting, and pause permissions across different wallets.

If a role address differs from the deployment wallet, the release script can only configure the role address — it cannot obtain that wallet's private key. The corresponding operations private key must be written into `backend/.env` separately by an administrator.

## 3. One-Command Release

Run from the `contracts` directory:

```bash
npm run release:testnet
```

The command executes, in order:

1. Runs the full contract test suite.
2. Compiles the Solidity code and exports the ABI to `shared/contracts`.
3. Deploys Gateway, MembershipIdentity, and Collectibles.
4. Sets the current membership fee and level `rank`.
5. Assigns admin, funds, minting, metadata, and pause roles.
6. Syncs addresses, starting blocks, and reusable platform operations private keys to the frontend and backend environment files.
7. Re-reads the on-chain bytecode, fee, levels, and roles to confirm the release is complete.

The release results are stored in:

```text
contracts/deployments/monadTestnet.json
shared/contracts/monadTestnet.deployment.json
```

The deployment files contain only public addresses, transaction hashes, blocks, and roles — never private keys.

## 4. Auto-Synced Content

`backend/.env` gets updated with:

```env
MEMBERSHIP_TREASURY_ADDRESS=...
MEMBERSHIP_FEE_WEI=...
MEMBERSHIP_PAYMENT_CONTRACT_ADDRESS=...
MEMBERSHIP_IDENTITY_CONTRACT_ADDRESS=...
COLLECTIBLES_CONTRACT_ADDRESS=...
MEMBERSHIP_IDENTITY_START_BLOCK=...
COLLECTIBLES_START_BLOCK=...
```

When an operations role address equals the deployment wallet, the corresponding platform operations private key is also synced:

```env
MEMBERSHIP_TREASURY_MANAGER_PRIVATE_KEY=...
IDENTITY_MINTER_PRIVATE_KEY=...
IDENTITY_LEVEL_MANAGER_PRIVATE_KEY=...
IDENTITY_URI_MANAGER_PRIVATE_KEY=...
COLLECTIBLE_TYPE_MANAGER_PRIVATE_KEY=...
COLLECTIBLE_MINTER_PRIVATE_KEY=...
COLLECTIBLE_URI_MANAGER_PRIVATE_KEY=...
```

`frontend/.env` or `frontend/.env.local` gets the three `NEXT_PUBLIC_*_CONTRACT_ADDRESS_MONAD_TESTNET` addresses updated.

## 5. Running Steps Individually

```bash
npm run compile          # Compile and export ABI
npm run deploy:testnet   # Deploy and initialize only
npm run sync:testnet     # Re-sync the frontend and backend using the deployment file
npm run verify:testnet   # Re-verify on-chain code, fee, levels, and roles
```

FastAPI must be restarted after syncing. Next.js should also be restarted after environment variable changes, so the browser can pick up the new addresses.

## 6. Post-Release Checks

- `/api/v1/membership/me` returns the Gateway's current on-chain fee and contract address.
- Users call `join(paymentId)` via MetaMask, with the amount equal to `membershipFee`.
- After membership verification succeeds, the backend operations wallet calls `mintIdentity()`.
- When a user's points reach a higher level and they actively claim it, the backend calls `updateMembershipLevel()`.
- Admins change the subsequent membership fee via `PUT /api/v1/membership/admin/fee`.
- Admins view or withdraw the Gateway balance via `/api/v1/membership/admin/treasury`.
