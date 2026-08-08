# Fanora Week 3 Demo Guide

## 1. Pre-Demo Checklist

- FastAPI: `http://localhost:8000/api/v1/health`
- OpenAPI: `http://localhost:8000/docs`
- Next.js: `http://localhost:3000`
- Wallet is switched to Monad Testnet, Chain ID `10143`
- Wallet holds a small amount of test MON
- `NEXT_PUBLIC_API_URL` points to the current FastAPI instance
- WalletConnect, the Monad RPC, and the three contract addresses are already configured
- If demoing NFT publishing, the backend Pinata and collectibles operating wallet are already configured

## 2. Recommended Demo Script

### Flow A: Wallet Login

1. Open the homepage.
2. Click "Connect Wallet."
3. Choose MetaMask, WalletConnect, or another RainbowKit wallet.
4. Sign the login challenge; emphasize that this signature costs no gas and doesn't authorize any asset transfer.
5. After a successful login, land on `/collection`, showing the unified user, primary wallet, and collection page.

Success criteria: the address recovered from the signature on the backend matches the connected wallet, and the same Fanora session is created or restored.

### Flow B: Community, Quests, and FAN

1. Open `/community`, showing the official community and check-in entry point.
2. Complete the daily check-in, or go to `/community/tasks` to claim a quest.
3. Open `/community/creations`, showing Markdown, multiple images, likes, favorites, and two-level replies.
4. Complete a currently supported auto-verified quest.
5. Return to Profile or the FAN ledger, showing the idempotent reward and lifetime FAN.

Success criteria: repeated requests don't grant duplicate rewards; both the available FAN balance and the lifetime total come from the backend.

### Flow C: Formal Membership and the ERC-721 Membership Certificate

1. A user who hasn't yet joined opens `/membership/join`.
2. The frontend reads the current membership fee from the Gateway, rather than hardcoding 1 MON in the UI.
3. The wallet submits a `join(paymentId)` transaction.
4. The backend verifies the transaction, event, amount, sender, chain ID, and confirmation count.
5. Open `/collection`, sync the identity, and generate the membership certificate.
6. Show the tokenId, metadata, transaction status, and MonadVision link.

Success criteria: the same user/wallet never has its identity created twice; refreshing the membership certificate never changes the tokenId.

### Flow D: Fan NFT Publishing and Purchase

1. Open `/collections`, showing real NFTs, category filters, price, supply, and creators.
2. Open an `/item/[id]` page, showing the image, Markdown story, attributes, and mint records.
3. Use a formal member account to go to `/collections/create`.
4. Upload an image, fill in the name, description, theme, FAN price, supply, and copyright declaration.
5. After publishing, show the Pinata, token-type creation, and Monad confirmation progress.
6. Switch to another user and purchase with FAN.
7. On `/collection`, view the newly acquired ERC-1155 and try setting it as an avatar.

Success criteria: publishing deducts the publishing fee; purchasing deducts the buyer's FAN, adds FAN to the creator, and mints to the verified buyer's primary wallet.

### Flow E: LangGraph Fan Profile and FEAR and DREAMS

1. Log in as a formal member and join the official community.
2. Open `/profile`, showing the score, fan type, explanation, and eligible-quest recommendations generated from aggregated database activity.
3. Open `/community/tasks/fear-and-dreams`, claim the quest, and submit a live-event memory with specific detail.
4. Show the conclusion, score, and reasoning from the most recent AI review; then submit something like "hahahaha" to demonstrate the anti-spam rejection, which grants no FAN.
5. After a passing review, show the 500 FAN and NFT reward status.
6. When the on-chain configuration is complete, open the MonadVision memorial-ticket link; when configuration is incomplete, show `WAITING_CONFIGURATION`, illustrating that the system never fakes a transaction.

Success criteria: a rejected submission can be resubmitted; a passing result is rewarded only once; the memorial ticket uses `/img/fanora/eason-concert.webp`, and the same user, quest, and version never mint twice.

### Flow F: AI-Generated Limited-Edition Fan NFT Draft

1. A formal member opens the NFT publishing entry point.
2. Fills in the theme, fan story, and visual style, and clicks "AI Generate Draft and Image."
3. Show the auto-filled name, description, attributes, and image, then manually edit any field.
4. Emphasize that the Agent doesn't decide the price or supply, and never auto-publishes; only after the user confirms does it move into the original publishing flow.

Success criteria: with the image model configured, a Base64 image is returned; when unconfigured, an editable metadata draft is returned and the user can upload their own image.

## 3. Fallback When Real On-Chain Transactions Can't Be Demoed

- Show the three deployed contracts and their deployment transactions in MonadVision.
- Show existing real market data and NFT details in `/collections`.
- Show the backend OpenAPI's NFT, membership, and auth endpoints.
- Show the `/profile` fan profile and Quest review results — these database-driven flows don't depend on real on-chain writes.
- Run the frontend production build, targeted tests, and Hardhat tests as reproducible evidence.
- Clearly state which steps weren't performed live due to a missing test MON, Pinata, operating wallet, or database environment.



## 4. Feedback Log After the Demo

Recommended to record:

- The wallet type used and the last four characters of the address.
- Whether login, joining, the membership certificate, publishing, and purchasing succeeded.
- The transaction hash, or the step where it failed.
- Any page errors, console errors, or noticeable lag.
- Which flow the team most wants to prioritize completing next.
