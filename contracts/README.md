# Fanora Contracts

This module holds Fanora's three official Solidity contracts on Monad:

- `FanoraMembershipGateway`: reads and collects the dynamic official membership fee, prevents paymentId replay, and holds funds while allowing fund administrators to withdraw.
- `FanoraMembershipIdentity`: a non-transferable ERC-721 SBT; each wallet may hold at most one membership identity, and the tokenId remains unchanged when the level or membership card metadata is updated.
- `FanoraCollectibles`: ERC-1155 concert commemorative cards, limited-edition fan NFTs, custom commemorative badges, and task-limited Badges, with constraints on supply, per-wallet caps, time windows, claimKey, transfer policy, and metadata freezing.

The early single-ERC-1155 `ProofOfFandomBadge` prototype has been removed and is no longer part of the current architecture.

## Common Commands

```bash
npm install
npm run compile
npm test
npm run release:testnet
```

There are currently 19 Hardhat tests. Monad Testnet deployment information is stored in `deployments/monadTestnet.json`; the synced public ABI and addresses live in `../shared/contracts`.

## Permissions

- Gateway: admin, fund administrator, and pause roles.
- MembershipIdentity: admin, minting, level, URI, and pause roles.
- Collectibles: admin, type management, minting, URI, and pause roles.

On testnet, a single deployment wallet may be shared temporarily; in production, permissions must be split across minimal-privilege accounts, and `DEFAULT_ADMIN_ROLE` must be migrated to a multisig or equivalently secure wallet. No deployment or operational private key may ever enter the frontend environment variables or Git.
