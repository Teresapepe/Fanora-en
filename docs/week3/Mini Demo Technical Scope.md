# Mini Demo Technical Scope

## What's the one core feature that most needs to be done this week?

This week we're building only one core feature:

> **Turn a simulated community member's interaction data into an explainable fan-profile card.**

The user inputs or selects the following data:

- Fan Token count;
- number of completed quests;
- active days;
- number of referrals;
- number of on-chain interactions.

The system returns and displays:

- an overall score;
- activity, loyalty, influence, and contribution scores;
- fan type and tags;
- a short explanation of the reasoning;
- a draft Badge suggestion (shown when the rules are met, but never actually minted).

The most important thing this week isn't adding more features — it's making sure a tester can complete the input, see the result, and understand the basis for the profile within 3 minutes.

## Which existing tools, contracts, SDKs, or code can be reused?

### Frontend

- Reuse the existing **Next.js 15, React 19, and TypeScript** project — no new frontend project is set up.
- Reuse the existing Axios API client to call the backend analysis endpoint.
- Reuse Bootstrap, Lucide React, and the existing Fanora page styles to quickly complete the input form and profile card.
- Reuse the tier images already in `frontend/public/img/badges/` as demo visual assets.
- Reuse the display data and copy structure in `frontend/data/fanora.ts` to reduce duplicate work.

### Backend and Agent

- Directly reuse the FastAPI endpoint: `POST /api/v1/agent/fan-profile/analyze`.
- Reuse the existing `FanProfileRequest` and `FanProfileAnalysis` data structures for input validation and result output.
- Reuse the existing LangGraph fan-profile workflow, including scoring, classification, tagging, risk-level assignment, and Badge-draft generation.
- Reuse the existing deterministic-rule fallback; the demo runs reliably even without a configured model API.
- Reuse the existing endpoint tests as the most basic acceptance evidence.

### Contracts and Web3 SDK

- The repo already has Monad Testnet deployment records, along with the Membership Gateway, Membership Identity, and Collectibles contracts.
- RainbowKit, wagmi, and viem are already available and can be reused later for wallet connection and on-chain reads.
- This week's demo doesn't need to call these contracts or connect a real wallet. They only serve as existing infrastructure for later validating on-chain identity capabilities — they're not part of this week's core flow.

## Which features can't be completed for now, and need to be simplified or mocked?

| Feature | This week's approach | Reason |
| --- | --- | --- |
| Collecting community data from Discord, Telegram, X, etc. | Use 3–5 preset member datasets as mocks | Real platform integration needs authorization, data cleaning, and privacy handling |
| Real on-chain behavior aggregation | Manually input or use preset on-chain interaction counts | Multi-chain indexing and behavior classification are beyond this week's scope |
| Free-form AI analysis | Prioritize the existing rules; model output is an optional enhancement | Avoid model configuration, cost, or instability blocking the demo |
| Fan Badge minting | Only show the draft Badge suggestion and image — no transaction sent | This week validates the value of the profile, not the asset-issuance flow |
| Wallet login | Use a fixed demo wallet address | Avoid adding signature, network-switching, and wallet-compatibility issues |
| Automatically granting points or rewards | Only show the suggestion — don't modify any real account data | Automatic execution involves permissions, security, and business-rule validation |
| A full community backend | Only build a single input-and-result page | Ensures this week's work can be finished, demoed, and gather feedback |
| Long-term profile storage and historical comparison | Not shown this week; only the current result is saved if necessary | Historical trends aren't required for validating the core hypothesis |

## The Minimal Closed Loop for This Week's Demo

1. Open the Mini Demo page.
2. Select a set of simulated fan data, or fill in data manually.
3. Click "Generate Fan Profile."
4. The frontend calls the existing analysis endpoint.
5. The page displays the score, type, tags, explanation, and draft Badge suggestion.
6. Ask the tester: was the result easy to understand, and did it help identify core fans?

As long as this loop can be reliably demoed, this week's goal is considered met. Real platform integration, wallet connection, and on-chain minting are not part of this week's acceptance criteria.
