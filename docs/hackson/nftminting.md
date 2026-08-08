# Fanora AI Co-Creation NFT Game Design Proposal

> Document version: v2.1
>
> Update date: 2026-08-01
>
> Scope: Fanora Hackathon Demo and subsequent gamification iterations
>
> Current network: Monad Testnet
>
> Core principle: game-theoretic randomness happens during the "generate a publishable NFT draft" stage; IPFS upload, on-chain publishing, and the real NFT Mint are all deterministic operations that never involve random outcomes.

## 1. Project Overview

### 1.1 Product Name

**Fanora Memory Forge: AI Fan Memory Forging Workshop**

### 1.2 One-Sentence Gameplay

Fans accumulate FAN through community quests, refine their story under the guidance of an AI Agent and receive an AI rarity score, then choose a FAN investment and forging strategy to play a single round of in-app generation game; on success they get an editable, publishable NFT draft, on failure they get a Fragment and keep accumulating, and only after the user confirms is it deterministically published to Monad.

### 1.3 Core Experience

Fanora isn't a standalone NFT lottery tool — it's a gamified loop connecting fan growth with creation:

```text
Participate in community and quests
    ↓
Earn FAN, levels, and identity
    ↓
AI analyzes the story and materials
    ↓
Choose an investment and run an in-app Forge
    ↓
Success gets an NFT draft / failure gets a Fragment
    ↓
After confirmation, publish as a limited-edition Monad NFT
    ↓
Get liked, collected, and purchased, and keep growing
```

### 1.4 Value the Player Gets

- Ordinary fans: participate in quests, collect works, prove what they've supported.
- Active fans: accumulate FAN, level up, climb the leaderboard, earn limited-edition Badges.
- Deeply engaged fans: turn real memories into displayable, verifiable on-chain collectibles.
- Fanfic creators and fan-support stations: lower the creative barrier, publish limited-edition works, and earn FAN from collecting behavior.
- Creators or artist management: identify core fans and design downstream benefits based on level, Badge, and works.

## 2. Design Goals and Boundaries

### 2.1 Hackathon Goal

Let judges understand and see a complete path within 3 minutes:

1. A fan connects their wallet and becomes a formal member.
2. The fan earns FAN through quests and interactions.
3. The fan enters the AI co-creation workbench, selects a template and style, and tells their story.
4. AI Vision and an LLM output a five-dimension score, a RareScore, a rarity level, and recommended issuance parameters.
5. The player sets supply, price, and Forge investment, views the success rate, and picks a forging strategy.
6. Clicking "Start Generation" triggers an in-app random determination on the backend.
7. On success or super success, the AI image generator is called and produces an editable NFT draft; on failure the player gets a Fragment, and no on-chain operation occurs at all.
8. After confirming the draft, issuance parameters, and copyright declaration, the system deterministically uploads to IPFS and publishes a Monad ERC-1155.
9. The work enters the Gallery, other fans collect it with FAN, and the NFT is delivered to their wallet.

### 2.2 Design Principles

- **Story first**: AI scores and attributes should explain the story and contribution behind the work, not predict future price.
- **Risk without endangering on-chain assets**: the random outcome only determines whether a publishable draft is obtained this time, and its bonus rarity attributes.
- **Controllable outcome**: even if the Forge succeeds, the name, description, image, price, and supply must still be confirmed by the user.
- **Clear boundaries**: the in-app Forge Game handles probability and Fragments; the publishing service handles the FAN ledger, IPFS, and on-chain transactions.
- **Collector-friendly**: a formal purchase uses guaranteed minting; refund on failure, so fans never lose FAN with nothing in return.
- **Contribution-driven**: FAN comes from real participation — check-ins, quests, publishing, replies — not Token speculation.
- **Bounded on-chain footprint**: important identities and collectibles go on-chain; high-frequency points, quest status, and review records stay in PostgreSQL.
- **Mobile-first**: desktop uses a three-column workbench; mobile uses a step-by-step "Select → Converse → Preview → Publish" flow.

### 2.3 Out of Scope for This Phase

- No freely tradable ERC-20 FAN Token will be issued.
- No NFT floor price, ROI, or price prediction.
- No secondary-market matching, staking, lending, or yield promises.
- No multi-community, multi-artist, or complex creator backend.
- The AI model will not directly execute deductions, random determination, or on-chain operations.
- Real on-chain Minting will never randomly fail, and no probability game will be implemented in the smart contract.
- Fragments, RareScore, or in-app Forge results will never be packaged as financial assets with cash value.

## 3. Current System State and Design Basis

The following is based on the current codebase and project documentation.

| Capability | Current status | Role in the game |
| --- | --- | --- |
| RainbowKit wallet connection and signature login | Implemented | Player account and on-chain identity entry point |
| Gateway membership fee and formal membership | Implemented | Membership gate for entering the quest and creation system |
| FAN available balance and lifetime total | Implemented | Separates spending currency from growth experience |
| Check-ins, quests, posting, replies, likes, favorites | Implemented | Main source of FAN and the community loop |
| Leaderboard and membership tiers | Implemented | Immediate feedback, long-term growth, and core-fan identification |
| ERC-721 membership identity | Implemented | Stable-tokenId on-chain membership credential |
| ERC-1155 collectibles | Implemented and deployed | Limited-edition NFTs, quest Badges, memorial cards |
| AI NFT conversation workbench | Implemented | Collects the story, organizes the brief, generates and iterates on the work |
| Visual templates, styles, and reference images | Implemented | Controls the work's style, asset source, and copyright boundaries |
| AI image, name, description, and attribute draft | Implemented | Lowers the creative barrier for deeply engaged fans |
| IPFS metadata and Monad publishing | Implemented | Creates the real on-chain asset after confirmation |
| Gallery likes, favorites, purchases | Implemented | Content distribution and FAN circulation |
| Purchase-failure refund | Implemented | Protects the player's assets and purchase experience |
| AI rarity scoring | Not implemented, MVP to-do | Provides input for Forge success rate and recommended parameters |
| In-app Forge random determination | Not implemented, MVP to-do | The core game-theoretic step when the player clicks generate |
| Perfect Forge and Fragment | Not implemented, MVP to-do | Success surprise, failure accumulation, and retry |
| On-chain random Mint | Not being built | On-chain publishing stays deterministic |

## 4. Player Roles

### 4.1 Collector Fans

Main behavior: check-in, complete quests, browse the Gallery, like, favorite, and buy NFTs.

Core motivation: obtain memorabilia, support a favorite creator, showcase their fan identity.

### 4.2 Growth-Oriented Fans

Main behavior: consistently participate in the community, accumulate lifetime FAN, level up their membership, climb the leaderboard.

Core motivation: gain recognition, limited-edition Badges, and future fan benefits.

### 4.3 Creator Fans

Main behavior: use the Agent to organize their story, generate works, publish limited-edition NFTs, maintain a personal portfolio.

Core motivation: express emotion, lower creative costs, gain community recognition and FAN rewards.

### 4.4 Official Operators

Main behavior: configure quests and rewards, provide licensed asset templates, observe high-value fans, design tier benefits.

Core motivation: reduce operating and moderation costs, and build sustainable fan relationships.

## 5. Core Game Loop

### 5.1 Daily Loop

```text
Check-in / quests / interaction → earn FAN → view level and leaderboard → unlock creation or collecting opportunities
```

The daily loop keeps ordinary fans coming back, and builds up FAN for creation and collecting.

### 5.2 Creator Loop

```text
Select a template → converse with the Agent → AI scoring → set issuance parameters and Forge investment
→ in-app probabilistic generation → success gets a draft / failure gets a Fragment
→ confirm and pay the publishing fee → get the creator's first NFT → the work enters the Gallery
→ get likes, favorites, purchases, and FAN income
```

### 5.3 Collector Loop

```text
Discover a work → read the fan story → check attributes and remaining supply
→ buy with FAN → the backend mints an ERC-1155 → shown in the Collection
→ set a held collectible as an avatar / share the on-chain record
```

### 5.4 Long-Term Loop

```text
Lifetime FAN accumulation → membership tier increases → ERC-721 identity updates
→ unlock limited quests, asset packs, Badges, creative permissions, or offline benefits
```

The long-term loop shouldn't just provide numerical growth — it should progressively tie into real fan benefits, such as priority ticket purchase, exclusive content, exclusive merchandise, and event eligibility.

## 6. AI Co-Creation Gameplay

### 6.1 Creation Workbench Structure

Desktop continues the current three-column workbench:

| Area | Content | Player experience |
| --- | --- | --- |
| Left: Inspiration configuration | Visual templates, visual styles, reference images, custom templates | Establish the creative boundaries first |
| Middle: Story & Art Agent | Ask one question per round, organize the story state, and suggest the next step | Feels like refining a memory together with a creative partner |
| Right: NFT showroom | Image versions, name, description, attributes, supply, price | Always see what the final work will look like |

### 6.2 Agent Responsibilities

The Agent can:

- Extract themes, characters, events, emotions, and visual elements from the conversation.
- Judge whether there is enough information to generate, and prompt for missing fields.
- Retrieve and apply the visual templates currently available to the user.
- Generate or edit the name, description, image prompt, and public attributes.
- Call the image-generation tool only after the user explicitly confirms.
- Keep every round's image version, supporting continued iteration.
- Return a rule-generated, editable draft when the model is unavailable.

The Agent cannot:

- Automatically decide supply and price.
- Automatically deduct FAN, publish, or mint an NFT.
- Fabricate concerts, personal experiences, or licensing relationships that never appeared in the story.
- Bypass the copyright declaration, membership eligibility, or supply validation.
- Package market potential or future returns as a firm conclusion.

### 6.3 Recommended Conversation Steps

1. "Which fan memory do you want to record?"
2. "What's the most important emotion in this memory?"
3. "Are there any colors, objects, or scenes that must be kept?"
4. "Would you like to use an official asset template, or your own reference image?"
5. The Agent summarizes the story state, showing what information is still missing.
6. The Agent finishes the analysis, showing the RareScore, recommended supply, recommended price, and base success rate.
7. The player adjusts issuance parameters and chooses a Forge mode.
8. The player confirms FAN spending and clicks "Start Generating NFT."
9. The backend first completes the in-app probability determination; only on success is the image-generation tool called.
10. The player can continue editing the text or Forge again, and finally pick a satisfactory version to move on to publishing confirmation.

### 6.4 Two-Stage Generation

To control model costs and keep game outcomes credible, generation is split into two stages:

1. **Analyze**: analyzes the story, reference images, and issuance strategy, producing only the score, recommended parameters, and a structured prompt — no final image is generated.
2. **Forge**: after the player confirms the investment, the server deducts FAN and completes the random determination. Only on success is the image-generation model called; on failure, no image is generated, and a Fragment is returned instead.

This way, "failure" means this attempt at creative forging didn't complete — it isn't a blockchain transaction failure, nor is an already-generated NFT being destroyed.

## 7. In-App NFT Forge Game (MVP Core)

### 7.1 Game Object

The result of the Forge Game is a **publishable NFT draft**, not an on-chain NFT.

The draft includes:

- The final image, or image versions.
- The NFT name and story description.
- The RareScore and rarity tier.
- The five-dimension AI analysis.
- Public attribute tags.
- Recommended supply and recommended FAN price.
- The Forge outcome and this attempt's random record.

Only after the user clicks "Confirm Publish" following success does the system move into the IPFS and Monad flow.

### 7.2 Player Input

```json
{
  "title": "FEAR AND DREAMS",
  "story": "Concert Memory",
  "referenceImages": ["https://..."],
  "supply": 100,
  "priceFanTokens": 20,
  "forgeMode": "FOCUSED"
}
```

The player can adjust:

- `supply`: the planned issuance quantity.
- `priceFanTokens`: the planned unit sale price.
- `forgeMode`: this attempt's FAN investment, success rate, and the ceiling on the rarity of achievable results.

### 7.3 Forge Modes

The MVP recommends using three clear options, avoiding letting the player fill in an arbitrary "minting cost" that would make the rules hard to understand.

| Mode | Cost | Base modifier | Achievable results | Suited for |
| --- | ---: | ---: | --- | --- |
| Stable Forge | 10 FAN | +15% success rate | Normal / Special | Players who want stable generation |
| Focused Forge | 20 FAN | No modifier | Special / Rare | Balancing risk and rarity |
| Legendary Forge | 40 FAN | -15% success rate | Rare / Legendary | Players willing to chase high-rarity results |

The first experience can grant one free `Stable Forge`, but must still fully display the probability and result animation.

### 7.4 Success-Rate Model

The AI and deterministic rules first compute the base parameters:

```text
QualityFactor = 35 + RareScore × 0.45
StrategyFit = fit adjustment between supply and the recommended range, from -10 to +10
PriceFit = fit adjustment between price and the recommended range, from -5 to +5
LevelBonus = player-level adjustment, from 0 to +8
ModeModifier = Stable +15 / Focused 0 / Legendary -15

SuccessRate = clamp(
  QualityFactor + StrategyFit + PriceFit + LevelBonus + ModeModifier,
  20,
  95
)
```

Notes:

- The higher the `RareScore`, the higher the base completeness of the work, and the higher the generation success rate.
- The closer the supply and price are to the AI-recommended range, the higher the strategy adjustment.
- Blindly setting a high price or an extremely large supply does not raise the success rate — it actually lowers the fit score.
- Level only provides a small bonus and cannot let a high-level player reach 100%.
- The final success rate must be computed on the server; the frontend is only responsible for display.

Example:

```text
RareScore = 82
QualityFactor = 71.9
StrategyFit = +6
PriceFit = +3
LevelBonus = +4
ForgeMode = Legendary (-15)

SuccessRate = 69.9%, displayed as 70%
```

### 7.5 Perfect Forge Probability

First determine whether the attempt succeeds, then within a successful result, determine whether a Perfect Forge is triggered:

```text
PerfectRate = clamp(
  5 + (RareScore - 60) × 0.25 + ModePerfectBonus,
  5,
  20
)
```

| Mode | ModePerfectBonus |
| --- | ---: |
| Stable Forge | 0 |
| Focused Forge | +3 |
| Legendary Forge | +8 |

Perfect Forge never exceeds 20%, and it's a "conditional probability within a successful result" — the page must display the success rate and the Perfect probability separately, not merged into a single percentage.

### 7.6 Forge Results

#### Perfect Forge

- Call the image model to generate two candidate versions, and let the player pick one.
- The final RareScore gets a `+5` Forge Bonus, but the total score never exceeds 100.
- Earns the `Perfect Forge` in-app attribute.
- When using Legendary Forge and the final score reaches 90, a `Legendary` tier can be earned.
- Earns 1 in-app Perfect Forge achievement record.

#### Normal Success

- Call the image model to generate one candidate version.
- Earns a rarity tier matching the final score and the mode's ceiling.
- Unlocks editing, regeneration, and confirm-publish actions.

#### Failed Forge

- The image-generation model is not called; no IPFS file is created; the contract is not called.
- The conversation, story summary, AI score, prompt, and issuance parameters are all kept.
- Consumes the FAN for this Forge attempt.
- Earns 1 `Memory Fragment`.
- The player can edit the story or strategy and try again.

### 7.7 Fragment Rules

Fragments are an in-app, non-tradable item stored in PostgreSQL — not an ERC-1155, and never enter the user's wallet.

| Behavior | Result |
| --- | --- |
| Forge fails | Earn 1 Fragment |
| Collect 5 | Redeem for one free Stable Forge |
| Collect 10 | Redeem for one free Focused Forge |
| Using a Fragment for a retry that also fails | Still earns 1 Fragment, to avoid ever zeroing out |

The MVP does not allow Fragments to be transferred, bought, or sold. Fragments only serve failure accumulation and retries.

### 7.8 FAN Deduction and Exception Handling

- FAN is pre-deducted via a database transaction before a Forge starts.
- Every request must carry a unique `idempotency_key`, so repeated clicks only settle once.
- On a normal random-determination failure, there's no refund, and a Fragment is granted.
- AI, network, timeout, or server-side exceptions do not count as a game failure — they must be fully refunded, with no Fragment granted.
- A single user can have only one `ANALYZING` or `FORGING` task active at a time.
- The default daily Forge limit is 5, configurable by operations.

### 7.9 In-App Randomness and Auditability

MVP randomness never enters the smart contract, but it also can't be decided by frontend `Math.random()`.

The backend should:

- Use a cryptographically secure random source to generate the `random_roll`.
- Save the rules version, probability, random value, result, and timestamp.
- Generate a `server_seed_hash` before determination, and save the corresponding seed after the result, to make Demo auditing possible.
- Prohibit operators from temporarily adjusting the probability for a single user.
- Require any change to the probability configuration to produce a new version number, with historical records continuing to reference the old version.

## 8. AI Rarity Analysis (MVP)

### 8.1 RareScore

RareScore is used for game probability, result tiering, and creative suggestions — it does not represent market price or investment value.

```text
RareScore =
Originality × 25%
+ Visual Quality × 20%
+ Fan Emotion × 25%
+ Scarcity × 20%
+ Community Potential × 10%
```

| Dimension | Weight | What it analyzes |
| --- | ---: | --- |
| Originality | 25% | Uniqueness of expression, template repetition, degree of creativity |
| Visual Quality | 20% | Reference-image quality, composition information, color and visual completeness |
| Fan Emotion | 25% | Story specificity, personal memory, emotional resonance |
| Scarcity | 20% | Content exclusivity, private story, licensed materials, and issuance strategy |
| Community Potential | 10% | Topic relevance, sharing motivation, and community discussion value |

Before the final image is generated, `Visual Quality` evaluates the quality of the reference images and the visual brief's completeness; after a successful Forge generates the image, a re-evaluation can happen once, forming the final RareScore.

### 8.2 Scarcity Rules

The following rules can only serve as model input and explanatory labels — they cannot simply be summed up to exceed 100 points:

| Content feature | Suggested effect |
| --- | ---: |
| Authentic, already-licensed live footage | +15 |
| Specific, private story | +15 |
| Exclusive creative elements | +10 |
| Supply is within the recommended range | +5 |
| Uses only generic templates with no personal story | -10 |
| AI-generated image | No direct deduction — the focus is on whether the expression is original |
| Unclear copyright source | Not eligible for Forge — requires the declaration to be filled in first |

### 8.3 Rarity Tiers and Supply Suggestions

| Final score | Tier | Recommended supply | Available modes |
| --- | --- | --- | --- |
| 90–100 | Legendary | 1–25 | Legendary Forge success, or Perfect Forge |
| 80–89 | Rare | 10–100 | Focused / Legendary |
| 65–79 | Special | 50–300 | All modes |
| 40–64 | Normal | 100–500 | Stable / Focused |
| 0–39 | Draft | Recommend refining further | Legendary Forge not allowed for now |

The user can edit the supply and price, but the system should explain in real time how this will change the `StrategyFit`, `PriceFit`, and final success rate.

### 8.4 AI Output Structure

```json
{
  "rareScore": 82,
  "level": "Rare",
  "dimensions": {
    "originality": 85,
    "visualQuality": 78,
    "fanEmotion": 91,
    "scarcity": 76,
    "communityPotential": 73
  },
  "recommendSupply": {"min": 20, "max": 100, "default": 50},
  "recommendPrice": {"min": 10, "max": 40, "default": 20},
  "suggestions": ["Add the specific time this photo was taken", "Keep the ticket stub as the main visual element"]
}
```

### 8.5 Scoring Boundaries

- AI output must pass Pydantic structural validation and value clamping.
- The AI never directly returns or executes a random result.
- Price suggestions are only used for game strategy matching, and don't promise market acceptance.
- The same input can produce small differences across model versions — the scoring version must be recorded.
- When content review or copyright validation fails, the success probability isn't displayed, and Forge cannot start.

## 9. Deterministic Publishing and Real NFT Minting

### 9.1 Boundary Definition

A successful in-app Forge only yields a "publishable draft." Real NFT publishing no longer involves any probability determination:

```text
Forge success
    ↓
The user edits and confirms the final draft
    ↓
Pay the publishing fee
    ↓
Upload the image and metadata to IPFS
    ↓
Monad creates the ERC-1155 Token Type
    ↓
Mint the first NFT to the creator's wallet
```

### 9.2 Current Publishing Rules

| Parameter | Current rule |
| --- | --- |
| Publishing eligibility | Formal Fanora member, holding a successful Forge draft |
| Publishing fee | 100 FAN by default, configurable |
| Unit price | 1–1,000,000 FAN |
| Supply quantity | 1–1,000 units |
| Asset standard | ERC-1155 `FAN_LIMITED_NFT` |
| Storage | Pinata IPFS |
| Network | Monad Testnet |
| Creator's first unit | Deterministically minted after a successful publish |
| Purchase failure | Buyer's FAN is automatically refunded; the on-chain operation can be retried |

### 9.3 On-Chain Metadata

On-chain metadata can record the final RareScore, rarity tier, and Forge result, but must clearly indicate they come from Fanora's in-app game rules:

```json
{
  "name": "FEAR DREAMS",
  "description": "Fan Memory NFT",
  "image": "ipfs://...",
  "attributes": [
    {"trait_type": "Rare Score", "value": 87},
    {"trait_type": "Rarity Level", "value": "Rare"},
    {"trait_type": "Fan Emotion", "value": 95},
    {"trait_type": "Forge Result", "value": "Perfect"},
    {"trait_type": "Rules Version", "value": "forge-v1"}
  ]
}
```

### 9.4 Contract Principles

- Continue reusing the current `FanoraCollectibles` ERC-1155 contract.
- No new `FanoraMintGame.sol` contract will be added.
- The contract never stores RareScore, random numbers, Fragments, or Forge balances.
- The contract is only responsible for supply, per-wallet limits, mint timing, idempotent claiming, and asset ownership.
- FAN and Fragments continue to use PostgreSQL as the source of truth — no new ERC-20 `FanToken.sol` contract will be added.

## 10. FAN Economic System

### 10.1 FAN Positioning

FAN is an in-app, auditable unit of fan contribution — it is not an on-chain ERC-20 at this stage, and it does not promise redemption for cash.

The system must continue to distinguish:

- `fan_token_balance`: the currently spendable balance.
- `fan_token_lifetime_earned`: lifetime accumulated contribution, used for level growth, which never decreases with spending.

### 10.2 Earning FAN

- Daily check-in.
- Completing specified post replies, publishing creations, or event-page quests.
- Content passing AI/rule-based review.
- Valid community interaction — posting, replying, liking, favoriting, etc.
- Special events and operational rewards.

### 10.3 Spending FAN

- Stable Forge: 10 FAN.
- Focused Forge: 20 FAN.
- Legendary Forge: 40 FAN.
- Publishing a limited-edition NFT: 100 FAN by default.
- Buying a Gallery NFT: price set by the creator.
- Redeeming Fragments for free Forge attempts.
- P1 benefit redemption: limited templates, Badges, event eligibility, or merchandise raffle eligibility.

### 10.4 Circulation and Control

- FAN from an NFT purchase transfers from the buyer to the creator, forming the creator incentive.
- The publishing fee acts as a system sink, used to control junk works and unlimited issuance.
- Forge fees act as a system sink; a normal game failure is not refunded, but a system error must be refunded.
- All deductions must use idempotency keys, and the FAN ledger must distinguish `forge-spend`, `publish-fee`, `purchase`, `sale`, and `system-refund`.
- Operations should monitor the FAN earn/spend ratio, top-holder concentration, and abnormal mutual-purchase behavior.

## 11. Growth, Achievements, and Benefits

### 11.1 Membership Tiers

Tiers continue to be determined by deterministic thresholds on lifetime accumulated FAN. When a tier increases, the tier and metadata of the same ERC-721 membership identity are updated — it is not burned and reminted.

### 11.2 Creator Achievements

Recommend adding achievements that don't affect asset prices:

- First Memory: first NFT published.
- First Forge: first completed in-app Forge.
- Perfect Moment: first Perfect Forge triggered.
- Never Give Up: completed 5 free retries using Fragments.
- Storyteller: published 3 works with complete stories.
- Community Favorite: a single work reaches a specified number of favorites.
- Supported Creator: first NFT sold.
- Memory Keeper: collected works from 5 different creators.
- Monad Publisher: completed first Monad on-chain publish.

Achievements are best implemented first as database records and profile-page displays; rare, limited-edition, or event-based achievements can later be minted as ERC-1155 Badges.

### 11.3 Downstream Benefit Unlocks

| Condition | Example unlockable benefit |
| --- | --- |
| Formal membership | Access to the AI co-creation workbench, Forge participation, NFT publishing |
| Active tier | Small LevelBonus, more daily Forge attempts, limited templates |
| Core-fan tier | Priority event registration, exclusive content, memorial Badges |
| Creator achievements | Gallery featured placement, themed showrooms, co-branded asset-pack applications |

Benefits must have their validity period and fulfillment conditions clearly defined by operations. An on-chain Badge only proves eligibility or history — it doesn't mean the benefit remains valid forever.

## 12. Page and Interaction Design

### 12.1 `/collections/create` AI Co-Creation Workbench

Must display:

- Current FAN balance, Fragment count, and publishing fee.
- Current template, style, and reference images.
- Agent conversation and story state.
- The AI's five-dimension score, RareScore, rarity tier, and improvement suggestions.
- Recommended supply, recommended price, and how well they match the player's current settings.
- The Stable, Focused, and Legendary Forge modes.
- Current success rate, Perfect probability, mode cost, and possible outcomes.
- Forge animation, random result, and this attempt's record number.
- The image version gallery and currently selected version.
- Name, description, attributes, supply, and FAN price.
- Copyright declaration and publish confirmation.
- Progress for IPFS, Token Type creation, and the creator's first mint.

The Forge confirmation modal must clearly state: how much FAN this attempt costs, the success rate, the Perfect probability, that failure grants 1 Fragment, and that "this step does not execute an on-chain transaction."

The pre-publish confirmation modal must clearly state: the publishing fee, supply quantity, unit price, that the creator receives 1 unit first, and that "the publishing stage no longer involves any random determination."

### 12.2 Forge Result States

#### Perfect Forge

- Use a highlighted, full-screen result animation, but don't disguise it as already minted on-chain.
- Copy: `Perfect Forge! Legendary draft unlocked.`
- Show the two candidate image versions, the RareScore bonus, and the achievement.
- Primary button: `Select version and continue editing`.

#### Normal Success

- Copy: `Forge Success! NFT draft generated.`
- Show the generated image, RareScore, tier, and public attributes.
- Primary button: `Edit and prepare to publish`.

#### Failed Forge

- Copy: `Forge Failed. Memory Fragment +1.`
- Show how many more Fragments are needed for a free retry.
- Keep the story summary and parameters — don't clear the workbench.
- Primary button: `Adjust strategy and try again`.

The result page must never display a tokenId, contract address, or `NFT Minted`, since the on-chain asset hasn't been published yet at this point.

### 12.3 `/collections` Gallery

Work cards mainly display:

- Image, name, and creator.
- FAN price.
- Minted / total supply.
- Like and favorite counts.
- Sold-out status.

Complex investment metrics or exaggerated rarity copy are not shown on the listing page.

### 12.4 `/item/{id}` Work Detail

Must display:

- The full fan story and accompanying images.
- Public attributes.
- Creator information.
- Price, remaining supply, and a buy button.
- IPFS metadata, contract address, tokenId, chain ID, and explorer link.
- Mint records and buyers.
- Purchase progress, success result, or failure refund notice.

### 12.5 `/collection` Personal Collection

Must display:

- The ERC-721 membership identity and current tier.
- The ERC-1155 NFTs, Badges, and memorial cards the user holds.
- Works the user has published.
- Transaction status and a Monad explorer entry point.
- The ability to set an owned collectible as an avatar.

## 13. Data and API Planning

### 13.1 Current Core Data

- `NftApplication`: the work's name, story, theme, attributes, price, supply, copyright declaration, and publishing status.
- `NftMetadataVersion`: image CID, metadata CID, content hash, and metadata version.
- `CollectibleTokenType`: ERC-1155 tokenId, supply, time window, transfer rules, and on-chain status.
- `CollectibleOwnership`: quantity held by a user, wallet, claim key, and mint status.
- `ChainOperation`: on-chain operation, idempotency key, transaction hash, confirmation count, and failure reason.
- `NftCreationReaction`: likes and favorites.
- FAN ledger: publishing fee, purchase fee, sales income, and failure refunds.

### 13.2 Current Core APIs

| API | Purpose |
| --- | --- |
| `GET /api/v1/nft/creations/agent/templates` | Get visual templates |
| `GET /api/v1/nft/creations/agent/styles` | Get visual styles |
| `POST /api/v1/nft/creations/agent/chat` | Advance one round of the Agent co-creation conversation |
| `POST /api/v1/nft/creations/ai-draft` | Generate an editable draft and optional image |
| `POST /api/v1/nft/creations` | Confirm and publish a limited-edition NFT |
| `GET /api/v1/nft/creations` | Get Gallery works |
| `GET /api/v1/nft/creations/{id}` | Get work details and mint records |
| `POST /api/v1/nft/creations/{id}/like` | Like |
| `POST /api/v1/nft/creations/{id}/favorite` | Favorite |
| `POST /api/v1/nft/creations/{id}/buy` | Buy and mint an NFT using FAN |
| `GET /api/v1/nft/me` | Get personal identity, collectibles, and applications |

### 13.3 New MVP Data

#### `nft_forge_session`

- `id`
- `user_id`
- `conversation_id`
- `status`: `COLLECTING / ANALYZED / FORGING / SUCCESS / PERFECT / FAILED / ERROR / PUBLISHED`
- `story_summary`
- `reference_image_urls`
- `supply`
- `price_fan_tokens`
- `forge_mode`
- `rules_version`
- `created_at / updated_at`

#### `nft_ai_analysis`

- `id`
- `forge_session_id`
- `rare_score`
- `rarity_level`
- `originality`
- `visual_quality`
- `fan_emotion`
- `scarcity`
- `community_potential`
- `recommend_supply_min / max / default`
- `recommend_price_min / max / default`
- `suggestions`
- `model_name / prompt_version`

#### `nft_forge_attempt`

- `id`
- `forge_session_id`
- `user_id`
- `idempotency_key`
- `forge_mode`
- `fan_cost`
- `success_rate`
- `perfect_rate`
- `random_roll`
- `perfect_roll`
- `server_seed_hash`
- `server_seed_reveal`
- `result`: `PERFECT / SUCCESS / FAILED / ERROR`
- `refund_status`
- `rules_version`
- `created_at`

#### `user_fragment_balance` and `fragment_ledger`

- Current Fragment balance.
- Earning, redeeming, and adjustment ledger entries.
- The source Forge attempt.
- Idempotency key and creation time.

#### `nft_generation_job`

- Only created after a successful Forge.
- Stores the image-generation status, model, prompt, output versions, errors, and duration.
- If the generation service fails, marks the Forge attempt as `ERROR` and triggers a FAN refund.

### 13.4 New MVP APIs

| API | Purpose |
| --- | --- |
| `POST /api/v1/nft/forge/analyze` | Analyze the story and reference images, and return a RareScore and recommended parameters |
| `PATCH /api/v1/nft/forge/{sessionId}/strategy` | Update supply, price, and mode, and recompute the success rate |
| `POST /api/v1/nft/forge/{sessionId}/start` | Pre-deduct FAN, complete the random determination, and start image generation on success |
| `GET /api/v1/nft/forge/{sessionId}` | Query the analysis, Forge, and generation status |
| `POST /api/v1/nft/forge/{sessionId}/retry` | Forge again using FAN or a Fragment |
| `POST /api/v1/nft/forge/{sessionId}/select-version` | Select a successfully generated image version |
| `GET /api/v1/nft/fragments/me` | Query the Fragment balance and ledger |
| `POST /api/v1/nft/fragments/redeem` | Redeem for free Forge attempts |

The existing `POST /api/v1/nft/creations` needs a new `forge_session_id`; the backend will only accept a session that belongs to the current user and is in `SUCCESS` or `PERFECT` status.

### 13.5 Downstream Data

- `creator_achievement`: achievement type, progress, unlock time, and Badge association.
- `nft_impression`: exposure, detail-page visits, and source, used for funnel analysis.

## 14. Risk Control, Copyright, and Fairness

### 14.1 Copyright

- Publishers must check and submit the copyright declaration.
- Official templates must record the licensed materials, permitted uses, and prohibited elements.
- The Agent should not generate a recognizable likeness of a real artist unless the material and licensing rules explicitly allow it.
- When users upload reference images, they should be prompted to confirm they have usage rights.
- Disputed works must support hiding the listing and stopping further minting; on-chain history cannot be deleted by the platform, which should be made clear before publishing.

### 14.2 Content Safety

- Both the AI draft and the user's final text should go through content review.
- The Agent's review conclusion cannot be used to bypass authorization for deductions or on-chain operations.
- If review fails, the editable draft should be kept — user content should not be destroyed outright.

### 14.3 Economic and Farming Risk

- Forge, publishing, purchasing, and rewards all use idempotency keys.
- Limit how often a single user can analyze, Forge, and generate, as well as concurrent tasks.
- The server stores the probability inputs and random results; the frontend is prohibited from submitting a `success=true`-style result field.
- Game failure and system error must use different statuses; only a system error is refunded.
- Fragment redemption must be logged and protected against concurrent double-spending.
- Probability rule updates use a new version — historical attempt calculations can never be modified.
- Monitor for circular purchases and abnormal FAN transfers among the same batch of accounts.
- The leaderboard should be based on contribution rules — purchase amount should not be directly equated with fan loyalty.
- Price and supply must have hard backend limits — they cannot rely on the frontend alone.

## 15. Demo Presentation Script

### 15.1 Two-Minute Main Thread

1. In Community, show a player earning FAN through quests.
2. Enter the AI co-creation workbench, select the "Concert Memorial Series" template and a visual style.
3. Tell the Agent a fan story, showing the Agent organizing the story state.
4. Show the AI's five-dimension score, RareScore, recommended supply, and recommended price.
5. Switch between Stable, Focused, and Legendary modes, showing changes in investment, success rate, and Perfect probability.
6. Click "Start Generating NFT," play the Forge animation, and show a success, Perfect, or Fragment result.
7. On success, show the AI-generated image, the version gallery, the name, description, and attributes.
8. Clearly explain that everything so far has been the in-app game, and no on-chain transaction has happened yet.
9. After confirming the copyright and issuance parameters, publish, and show IPFS, ERC-1155 creation, and the creator's first mint.
10. Enter the Gallery or detail page, buy with a second account, and show both accounts' Collection/FAN changes.

### 15.2 The Message Judges Should Remember

**Fanora first uses AI to understand a fan's story, then lets the player complete an in-app creative game using FAN and an issuance strategy; only after the user confirms a successful work is it truly published as a verifiable on-chain collectible.**

### 15.3 Fallback Plans for Exceptions

- If AI analysis is unavailable: show an already-prepared scoring session, without executing a random Forge.
- If image generation fails: show the system-error refund, without presenting it as a game failure.
- If a Forge random result isn't suitable for the live demo: use a preset demo account's historical Perfect attempt, and show the full audit fields.
- If IPFS or Monad is slow: show the transaction progress, historical successful works, and explorer links.
- If the wallet network has an issue: continue the demo using an already-logged-in account and already-minted collectibles.
- If a purchase fails: show the automatic refund and retryable status, explaining the asset-safety design.

## 16. Core Metrics

### 16.1 Creation Funnel

- Number of people entering the workbench.
- Rate of starting an Agent conversation.
- Rate of completing the AI analysis.
- Share of each Forge mode selected.
- Forge success rate, Perfect rate, and deviation from the rules' theoretical values.
- Retry rate after failure, and Fragment redemption rate.
- Image-generation success rate after a successful Forge.
- Rate of moving to publish confirmation after generation.
- Publishing success rate and average time.

### 16.2 Collecting Funnel

- Click-through rate from Gallery impressions to detail pages.
- Like, favorite, and purchase conversion rate on the detail page.
- Average number of collectors per work.
- Share of sold-out works.
- Purchase failure rate and refund success rate.

### 16.3 Ecosystem Health

- Daily FAN earned versus daily FAN spent.
- Share of FAN circulation from Forge fees, publishing fees, and purchases.
- System-error refund rate and average refund time.
- FAN spending and retention differences across Stable, Focused, and Legendary modes.
- Creator income distribution.
- 7-day quest retention and creator repeat-publish rate.
- Copyright complaint rate, review rejection rate, and abnormal mutual-purchase rate.

## 17. Development Plan and Implementation Order

### Phase 0: Already-Completed Closed Loop

- Wallet login, formal membership, and FAN.
- Quests, check-ins, community interaction, levels, and leaderboard.
- AI conversation, templates, styles, reference images, and image generation.
- User confirmation of name, description, attributes, price, and supply.
- IPFS publishing and Monad ERC-1155 creation.
- Creator's first mint, Gallery, likes, favorites, and purchases.
- Purchase-failure refund, Collection display, and on-chain explorer links.

### Phase 1: Data Model and Rules Service

- Add Forge session, AI analysis, Forge attempt, and Fragment balance/ledger models.
- Add database migrations, unique constraints, indexes, and idempotency keys.
- Implement `ForgeRulesService`, centrally maintaining costs, modes, probability bounds, and rules versions.
- Implement the supply/price matching algorithm, level bonus, and success-rate computation.
- Use a cryptographically secure random source; store the seed hash, roll, and result.
- Add unit tests for formula boundaries, probability computation, duplicate requests, and concurrent Fragment spending.

### Phase 2: AI Analysis and Generation Split

- Extend the existing NFT Agent to add a structured five-dimension score and issuance recommendations.
- Split the existing "single call directly generates the image" into an Analyze step and a post-Forge Generate step.
- AI analysis is free; a generation task is created only after a successful Forge.
- Add content safety, copyright declaration, and input-completeness checks.
- Store the model name, prompt version, raw structured result, and fallback source.
- Cover LLM-unavailable, structural-validation-failure, and model-timeout scenarios in tests.

### Phase 3: FAN, Fragment, and the State Machine

- Implement Forge FAN pre-deduction and `forge-spend` ledger entries.
- A normal Failed Forge consumes FAN and grants 1 Fragment.
- A system error writes `ERROR` and automatically generates a `system-refund` ledger entry.
- Implement redeeming 5 Fragments for Stable, and 10 for Focused.
- Limit concurrent tasks and daily Forge count per user.
- Add task-timeout scanning and abnormal-task recovery.

### Phase 4: Frontend Forge Game

- Add an AI scoring panel and RPG-style attribute display to `NftStudioWorkbench`.
- Add supply/price fit hints and a real-time success-rate preview.
- Add three Forge mode cards, FAN cost, and a risk confirmation modal.
- Add Analyze, Forging, Perfect, Success, Failed, and Error animation states.
- The Failed state keeps the session and parameters, and shows Fragment progress.
- The Success state connects to the existing image version gallery and edit form.
- Mobile shows a step-by-step flow: "Story → Analysis → Strategy → Forge → Edit → Publish."

### Phase 5: Deterministic Publishing Integration

- Add `forge_session_id` to `POST /nft/creations`.
- Validate the session's owning user, success status, selected image version, and that it hasn't already been published.
- Write the RareScore, rarity tier, Forge result, and rules version into the metadata attributes.
- Continue reusing the existing Pinata, Monad, ERC-1155, first-mint, and 100 FAN publishing-fee logic.
- Publishing failure follows the existing error-recovery path, without rolling back an already-settled normal Forge result.
- The page clearly separates Forge progress from Monad publishing progress.

### Phase 6: Integration, Testing, and Demo Data

- Wire up the full Analyze → Strategy → Forge → Generate → Publish pipeline.
- Prepare three demo records: Stable Success, Legendary Perfect, and Failed Fragment.
- Verify that a normal failure never calls the image model, IPFS, or the contract.
- Verify that a system exception is automatically refunded, with no Fragment granted.
- Verify that repeated clicks never double-deduct FAN, double-grant Fragments, or double-generate images.
- Verify that the publishing stage never re-randomizes, and that on-chain minting is affected only by real service errors.
- Complete frontend type checks, the build, backend tests, and contract regression tests.

### Phase 7: Downstream Growth

- Add Forge history, statistics, and seed-audit display.
- Add achievements like First Forge and Perfect Moment.
- Tie limited templates, Forge attempts, and event eligibility to tiers or Badges.
- Add a Gallery recommendation mechanism and time-limited Forge events.
- Balance the cost and probability of the three modes based on real data.

### Phase 8: Ecosystem Expansion

- Multi-artist or multi-creator asset packs, while continuing to use a unified identity protocol.
- Ticketing, merchandise, and offline-event partners reading public Badges and identity summaries.
- Creator-themed showrooms, co-branded events, and benefit verification.
- Evaluate a secondary market once compliance and user demand are clear.

## 18. Engineering Change List

### 18.1 Backend

| Module | Implementation |
| --- | --- |
| `backend/app/models/nft.py` | Add Forge session, analysis, attempt, and Fragment balance/ledger models |
| `backend/app/schemas/nft_agent.py` | Add scoring, strategy, Forge result, and status response schemas |
| `backend/app/agents/nft_studio.py` | Keep story collection, add an Analyze node; remove automatic image generation right after analysis |
| `backend/app/agents/nft_creation.py` | Only run final metadata and image generation after a successful Forge |
| `backend/app/services/nft_forge.py` | Add the rules computation, FAN settlement, random determination, Fragment, and state-machine service |
| `backend/app/services/nft.py` | Validate a successful Forge session at publish time, and write Forge metadata attributes |
| `backend/app/api/routes/nft.py` | Add Analyze, Strategy, Start, Retry, Status, and Fragment endpoints |
| `backend/app/core/config.py` | Add config for the three modes' costs, probability bounds, daily counts, and Fragment redemption |
| Database migrations | Create new tables, indexes, foreign keys, unique idempotency keys, and status constraints |

### 18.2 Frontend

| Module | Implementation |
| --- | --- |
| `frontend/components/nft/NftStudioWorkbench.tsx` | Integrate scoring, strategy, the Forge state machine, and publish validation |
| `frontend/components/nft/NftStudioWorkbench.module.css` | Add styles for the RPG attribute panel, mode selection, and result animations |
| `frontend/components/nft/ForgeStrategyPanel.tsx` | Add the three modes, success-rate display, and parameter-matching controls |
| `frontend/components/nft/ForgeResultModal.tsx` | Add Perfect, Success, Failed, and Error result modals |
| `frontend/components/common/FanTokenAmount.tsx` | Reuse for FAN display, add a Forge-deduction confirmation scenario |
| `frontend/lib/api/types.ts` | Add Forge session, analysis, attempt, and Fragment types |
| `/collections/create` | Keep the existing entry point, add the "Analyze → Strategy → Forge → Edit → Publish" steps |

### 18.3 Testing

| Test type | Must cover |
| --- | --- |
| Formula unit tests | RareScore boundaries, the three modes, clamp, level bonus, parameter matching |
| Ledger tests | Successful deduction, normal-failure deduction, system-exception refund, duplicate-request idempotency |
| Fragment tests | Granting, redeeming at 5/10, concurrent redemption, duplicate redemption |
| State-machine tests | Illegal state transitions, generation after success, no generation after failure, no republishing after publish |
| API integration tests | The full Analyze, Strategy, Start, Retry, Status, Publish pipeline |
| Frontend tests | Probability display, confirmation modals, result states, data retention on failure, error-refund messaging |
| Regression tests | Existing NFT publishing, purchasing, refunds, Collection, and the Monad contract tests |

### 18.4 Implementation Dependencies

```text
Data model and migrations
    ↓
Rules service and ledger transactions
    ↓
AI Analyze output
    ↓
Forge API and state machine
    ↓
Frontend strategy panel and result animations
    ↓
Image generation after success
    ↓
Publish API validation and metadata
    ↓
End-to-end testing and demo data
```

The frontend animations can be developed in parallel with the backend rules service, but before final integration, the `forge-v1` costs, probability formulas, status enums, and API fields must be frozen.

## 19. MVP Acceptance Criteria

The "AI co-creation NFT game closed loop" is deliverable only once the following are met:

- [ ] A formal member can enter `/collections/create`.
- [ ] The player can select a template, a visual style, and up to 6 reference images.
- [ ] The Agent can organize the story through a multi-round conversation and output a five-dimension score and RareScore.
- [ ] The system can recommend supply and price, and compute the strategy-fit adjustment in real time.
- [ ] The page offers the Stable, Focused, and Legendary Forge modes.
- [ ] The page separately displays the success rate, Perfect probability, FAN cost, and failure Fragment.
- [ ] Forge randomness is executed server-side and the rules version, probability, and random record are saved.
- [ ] All three game outcomes — Perfect, Success, Failed — display correctly.
- [ ] The final image generation is only called after a successful Forge, and the result enters the version gallery.
- [ ] A normal Forge failure deducts FAN and grants 1 Fragment.
- [ ] AI, network, or service exceptions trigger a full refund, with no Fragment granted.
- [ ] Collecting 5/10 Fragments can be redeemed for the corresponding free Forge.
- [ ] The user can edit the name, description, supply, and FAN price.
- [ ] The page clearly displays the publishing fee, current FAN, and copyright declaration.
- [ ] The Forge result page never shows a tokenId, contract address, or `NFT Minted`.
- [ ] The publish API only accepts a Forge session belonging to the current user that succeeded and hasn't been published.
- [ ] After a successful publish, the image and metadata are accessible via IPFS.
- [ ] The ERC-1155 tokenId, contract, and the creator's first mint can be found on Monad.
- [ ] The Gallery can display price, supply, likes, and favorites.
- [ ] Other users can buy with FAN and see the NFT in their Collection.
- [ ] The creator receives the purchase FAN, and the buyer is refunded on failure.
- [ ] The Demo never describes in-app FAN as an investable or guaranteed-appreciation on-chain Token.
- [ ] There's a fallback for AI, IPFS, or on-chain service exceptions, so the demo isn't derailed.

## 20. Final Product Statement

What makes Fanora unique is turning "generating an NFT" from an ordinary AI button-click into a creative game with scoring, investment, strategy, and success-plus-accumulation feedback, while clearly separating the in-app game from real on-chain asset operations:

1. **Contribution growth**: real quests and interactions produce FAN, levels, and leaderboards.
2. **AI analysis**: Vision and an LLM understand the story, generating a RareScore and issuance recommendations.
3. **In-app Forge**: the player chooses the investment and risk, succeeds and generates a draft, or fails and accumulates a Fragment.
4. **Deterministic publishing**: a successful draft, once confirmed by the user, is written to IPFS and published as a Monad ERC-1155.
5. **Community economy**: works get collected and purchased, and FAN circulates between fans and creators.

This ultimately forms Fanora's core gamification system:

> **Participate to earn FAN, strategy determines risk, Forge generates the work, the chain proves ownership.**
