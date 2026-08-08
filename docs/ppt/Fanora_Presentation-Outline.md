# Fanora Presentation Outline

> Purpose: draft outline for a project presentation deck aimed at hackathon judges and product/technical reviewers
> Recommended length: **2-minute Demo Day version prioritized**; 8–10 minute version kept as a long-form defense alternative
> Recommended page count: 6–8 pages for the 2-minute version; the long version keeps 17 body pages + 4 alternate appendix pages
> Core message: **Contribution creates identity, story becomes a work, strategy manages issuance risk, the chain proves final ownership.**

## 0. Demo Day 2-Minute Version (Preferred)

### 1. Narrative Goal

The 2-minute version should not open from an insider context like "fandom culture," "CP fans" (shipping culture), or "fan community" — it should open the way you'd introduce a real consumer product.

**First let the judges understand: there is already a group of users who continually participate, create, and spend. Fanora isn't creating a niche hobby — it's serving a market behavior that already exists.**

Suggested opening with a concrete spending scenario:

> I have a friend who's been a long-time fan, and she spends money every month on memberships, merchandise, fan-support activities, content creation, events, and concerts. For her, this isn't one-time impulse spending — it's long-term participation. She's also observed that some shipping-fandom or fan-merchandise projects, when the emotion, story, and community organizing come together, can generate revenue and profit in the hundreds of thousands to over a million range. Hearing this, judges don't need to first understand fandom culture to immediately grasp: this isn't niche entertainment — it's a group of users who are already reliably paying, creating, and spreading content.

> Note: the figures above should be presented as "interview observations / illustrative examples," not packaged as industry statistics. If real interview numbers are available on-site, they can be swapped in for a more precise version, e.g. "average of ¥300–¥2,000 per month" or "a single merchandise project's GMV in the hundreds of thousands to millions."

### 2. 2-Minute Page Structure

| Time | Page | What to convey |
| --- | --- | --- |
| 0:00–0:20 | Scenario & market | Fans aren't just tapping "like" — they're already consistently spending, creating, and organizing projects. |
| 0:20–0:40 | Problem | Contributions are scattered across platforms, group chats, images, and transactions, unable to accumulate into a long-term identity and verifiable asset. |
| 0:40–1:05 | Product | Fanora turns participation into FAN and membership growth, and hands stories to an AI Agent to co-create into works. |
| 1:05–1:30 | Demo path | Wallet login → check-in/quests → Agent co-creation → Forge → IPFS + Monad → Gallery. |
| 1:30–1:48 | Monad fit | High-frequency experience stays in-app; formal identity, collectibles, and proof of ownership go onto Monad. |
| 1:48–2:00 | Close | Fanora serves a group of people who are already continuously participating, creating, and spending — turning love into an identity and works that can be preserved. |

### 3. 2-Minute Script

Hi everyone, the project we're presenting is Fanora — an AI Agent–driven Web3 platform for fan identity and memory-NFT co-creation.

I want to start with a real spending scenario. I have a friend who's been a long-time fan, and she spends money every month on memberships, merchandise, fan-support activities, events, and content creation. She's also observed that some shipping-fandom or fan-merchandise projects, when the story, emotion, and community organizing come together, can generate revenue and profit in the hundreds of thousands to over a million range. So this isn't a niche hobby — it's a group of users who are already continuously participating, creating, and spending.

But the problem is, most of these contributions are scattered across different platforms: check-ins, posts, creations, purchases, fan-support activities, collecting — in the end, they just become a stream of posts, a few images, or an account that could disappear at any moment. Fans invest time, emotion, and money, yet find it hard to form a truly long-term identity and verifiable memory of their own.

Fanora wants to solve this. Users enter the community with their wallet, complete check-ins, quests, and interactions, and earn FAN and membership growth; these experiences feed into an AI Agent, which understands the story, emotion, scene, and symbolic elements through a multi-turn conversation, and creates it into a dedicated digital memorial work. The work then enters Memory Forge, where a five-dimension analysis and an issuance strategy determine how it's published.

Once a work is successfully issued, the final image and metadata are pinned to IPFS, and the collectible and ownership relationship are recorded on Monad and shown in the Gallery and the user's personal Collection. We don't put everything on-chain: high-frequency quests, FAN, and Agent state stay in-app to keep the experience smooth; the membership identity, NFT, and ownership relationship that truly need long-term proof are handed to Monad.

So what Fanora collects isn't just an image — it's "why I love this, what I've participated in, how this relationship became part of my identity." We serve a group of creators and consumers who already exist, letting their love be recorded, their identity be recognized, and their memories find a home.

### 4. Recommended Page Count for the 2-Minute Version

To truly hit 2 minutes, compress to 7 pages:

1. **Cover**: Fanora + Monad, core tagline.
2. **Real spending scenario**: a long-time fan's monthly spending, and the revenue and profit range of CP/merchandise projects.
3. **Problem**: contributions are scattered, identity is easily lost, works don't accumulate.
4. **Solution closed loop**: contribution → identity → AI co-creation → Forge → IPFS + Monad → Gallery.
5. **Live demo in one screen**: show the end-to-end loop with a single user path.
6. **Monad fit**: off-chain high-frequency experience + Monad long-term proof of ownership.
7. **Thanks / Call to Action**: let love become identity, let stories become works.

## Monad Fit and Brand Visual Guidelines

### 1. The Monad brand mark must appear in the top-left of every page

Every page in the deck should use the same brand combination as the product Header in its top-left corner — not just on technical pages:

```text
Fanora Logo  +  Blue-Purple Blend Mark  +  Monad Logo
```

Reference code: `frontend/components/headers/Header3.tsx`

- Fanora Logo: `/img/logo.png`, `/img/logo_white.png`
- Blue-Purple Blend Mark: `BrandBlendMark`, formed by overlapping a blue `#45BFEF` light point and a Monad purple `#836EF9` light point.
- Monad marks: `/img/monad-mark.svg`, `/img/monad-logo-light.svg`, `/img/monad-logo-dark.svg`
- Mark semantics: `Fanora + Monad · Built together`

Production requirements:

- On dark pages, prefer the white Fanora Logo plus whichever Monad dark/light variant has clearer contrast.
- On light pages, prefer the colored Fanora Logo plus the Monad light mark.
- The top-left brand area should keep a fixed position, fixed size, and fixed padding, serving as the deck's visual anchor.
- The cover, architecture page, Monad page, and Thanks page can enlarge the combined mark a bit; other pages should keep it light, so it doesn't compete with the main visual.

### 2. Monad's Role in the Product

Fanora's message about Monad must be clear: Monad isn't a decorative logo — it's the network carrying key long-term proof.

- **Network**: Monad Testnet, Chain ID `10143`.
- **Formal membership identity**: a non-transferable ERC-721 SBT, proving the user has completed formal activation and long-term participation.
- **NFT / Badge / collectibles**: ERC-1155, recording works, badges, and ownership relationships.
- **Final work ownership**: the image and metadata are pinned to IPFS, and ownership and collection relationships are verified on Monad.
- **Off-chain high-frequency experience**: check-ins, quests, FAN balance, Agent conversation state, and Forge attempts stay in PostgreSQL / on the server, keeping the experience fast and cost under control.

One-sentence message:

**Fanora keeps high-frequency interactions in-app, and hands the identity, works, and ownership that need to be preserved and proven long-term to Monad.**

## I. Presentation Goal

By the end of the presentation, the audience should understand: Fanora isn't simply an AI image-generation tool or an NFT trading platform — it's a complete closed loop connecting fan contribution, identity growth, AI co-creation, issuance strategy, and on-chain collecting.

The audience needs to remember three key phrases:

1. **Real contribution**: check-ins, quests, and interactions accumulate into FAN and long-term membership growth.
2. **Dedicated memory**: the AI Agent understands a multi-turn story and creates it into a continuous, iterable digital memorial work.
3. **Trusted ownership**: Memory Forge manages the issuance process, and the final work is recorded and verified by IPFS and Monad.

## II. Overall Narrative Structure

```text
A fan's emotional investment is hard to preserve
        ↓
Fanora turns contribution into identity and creative material
        ↓
The AI Agent co-creates the story into a dedicated work
        ↓
Memory Forge offers a strategic, auditable issuance experience
        ↓
IPFS + Monad complete permanent storage and proof of ownership
        ↓
The Gallery and community interaction feed the next round of growth
```

---

## III. Page-by-Page Outline

### Page 1 | Cover: Fanora, let love become identity, let stories become works

**Brand name**

Fanora

**Homepage core tagline**

**Fanora — let love become identity, let stories become works.**

**Product description**

An AI Agent–driven Web3 platform for fan identity, community contribution, and memory-NFT co-creation

**Supporting info**

- Monad Testnet
- Hackathon MVP · August 2026

**Visual suggestions**

- Use the fixed top-left brand combination: Fanora Logo + Blue-Purple Blend Mark + Monad Logo, consistent with `Header3.tsx`.
- Use a representative work or a product hero image as the main visual; Monad shouldn't just be a corner badge — the cover should clearly express "Fanora + Monad · Built together."
- The core tagline should be the largest text element on the cover; it can be split into two lines — "Let love become identity" / "Let stories become works" — but keep the meaning intact.
- The product description, network, and date should be small supporting info, not competing with the tagline for visual focus.
- Keep the cover clean — no feature lists or technical architecture.

---

### Page 2 | Starting from a long-time fan's monthly spending

**Core point**

The fan economy isn't an abstract niche interest — it's a group of real users who are already continuously participating, creating, and spending.

**Scenario opener**

A long-time fan might consistently spend money each month on:

- Membership subscriptions, digital content, and platform benefits.
- Merchandise, albums, tickets, exhibitions, and offline events.
- Fan-support activities, voting, fanfic/derivative works, image and video content, and community organizing.
- CP (shipping) fandom or fan-merchandise projects, where popular ones can generate revenue and profit in the hundreds of thousands to over a million range.

**Translation for judges**

Even without understanding fandom culture, judges can think of it as a market with three characteristics:

1. **Stable repeat purchases**: users don't buy once occasionally — they spend continuously and long-term around a relationship, a work, and an identity.
2. **High-intensity UGC**: users don't just consume — they actively create, spread, and organize events.
3. **Strong community collaboration**: purchasing, fan-support, voting, derivative works, and merchandise projects are often driven collectively by the community.

**Closing line**

What Fanora aims to serve is exactly this already-existing demand for emotional spending, community collaboration, and digital collecting.

**Visual suggestions**

- Open with an abstract infographic of a real spending receipt / community project / merchandise pre-sale — don't assume the audience already understands "CP fandom."
- The visual can progress through "monthly spending → community organizing → merchandise/works → collecting and identity."
- Present dollar amounts as "interview observations / illustrative examples," avoiding packaging them as unverified industry statistics.

---

### Page 3 | A fan's love shouldn't just live in a stream of posts

**Project introduction**

Fanora is an AI co-creation platform connecting fans, stories, and digital collectibles.

Every act of participation, interaction, and companionship becomes part of a fan's growth journey.

The AI Agent turns personal experiences and emotional memories into dedicated digital memorial works, giving every act of love a unique identity, permanent record, and verifiable value.

**Suggested page structure**

- First paragraph answers "What is Fanora."
- Second paragraph answers "What does Fanora record."
- Third paragraph answers "What value does Fanora ultimately create."

**Visual suggestions**

- Use a left-to-right progression: "Fan participation → emotional story → digital memorial work."
- Leave generous whitespace around the three paragraphs — no extra feature lists or technical jargon.
- A work image with a stage-memory or fan-collection atmosphere can serve as the right-side main visual.

---

### Page 4 | Fans keep giving, but the value disappears every time they switch platforms

**Core point**

The time, emotion, and creativity fans put in are scattered across multiple platforms, making it hard to form a sustainable identity, memory, or sense of ownership.

**Page content**

- Check-ins, interactions, creations, and event participation are recorded in fragments, unable to form a complete growth trajectory.
- Traditional membership identity depends on a single platform — once the platform changes, past honors and experience may vanish.
- General-purpose AI tools can generate images, but don't understand a fan's real story or long-term relationship.
- Traditional NFT platforms emphasize ownership and trading, but lack the creative process and emotional connection.

**Closing line**

The problem isn't that fans lack contribution — it's that these contributions have never been connected, understood, or preserved long-term.

**Visual suggestions**

- On the left, show scattered fragments — "check-ins, posts, quests, photos, favorites."
- On the right, use a gradually fading fan-identity silhouette to represent "unable to accumulate."

---

### Page 5 | Fanora lets one interaction grow into a collectible journey

**Core point**

Fanora uses one closed loop to connect contribution, identity, creation, issuance, and collecting.

**The closed loop**

```text
Community contribution
→ Earn FAN and membership growth
→ AI Agent co-creates story and visuals
→ Memory Forge issuance decision
→ IPFS + Monad NFT
→ Gallery collecting, interaction, and purchase
→ Back to community growth
```

**One-sentence explanation**

Web2-level simplicity + AI-driven personalized creation + the long-term verification and digital ownership that Web3 provides.

**Visual suggestions**

- Use a full-screen circular loop diagram on this page, avoiding stacked text cards.
- Use three colors to distinguish the community-growth, AI-creation, and on-chain-asset stages.

---

### Page 6 | Identity isn't bought — it's built up through repeated participation

**Core point**

Fanora starts from real participation, not from minting an NFT.

**Page content**

- Wallet-signature login activates a formal membership identity.
- Daily check-ins, community interaction, and quest contributions earn FAN.
- FAN records both a spendable balance and a lifetime accumulated growth total — spending never causes the membership tier to regress.
- A non-transferable ERC-721 SBT carries the formal membership identity, and a dynamic membership card syncs tier and growth.
- The leaderboard, public fan profile, and personal Collection display long-term contribution.

**Key difference**

Identity comes from sustained contribution, not a one-time purchase.

**Visual suggestions**

- Use the dynamic membership card interface as the main visual.
- Show a short path alongside it: "Participate → FAN → level → on-chain identity."

---

### Page 7 | AI doesn't just draw a picture — it listens to a story

**Core point**

Fanora's Agent isn't a one-shot prompt box — it's a creative partner able to continuously understand and refine the same work.

**Page content**

- Understands the story, emotion, scene, and symbolic elements through a multi-turn interview.
- Continuously maintains History and State, never losing the direction the user has already confirmed.
- Automatically refines the work's name, description, English image-generation prompt, and public attributes.
- Supports database-driven visual templates, user styles, and multimodal reference images.
- Can recommend templates, save the current direction as a private template, and call the image-generation tool under set conditions.

**Key difference**

A work isn't generated from one random prompt — it grows step by step out of the fan's experience.

**Visual suggestions**

- Use the screenshot from the AI NFT Studio page, `docs/image3.png`.
- Highlight the four key areas: "conversation panel — reference images — live preview — five-dimension analysis."

---

### Page 8 | True co-creation isn't one prompt — it's an ongoing conversation

**Core point**

LangGraph breaks creation down into trackable state and nodes, calling the image model only when truly needed.

**Simplified flow**

```text
Load visual template
→ Understand the story
→ Generate a structured work draft
→ Decide whether image generation is needed
→ Call the controlled Tool
→ Save the new State and Tool Trace
```

**Three triggers for image generation**

1. The user explicitly asks to "generate an image."
2. If there's still no first preview by the second round, the system automatically attempts generation.
3. The template, style, reference image, or core prompt has meaningfully changed and the work state has matured.

**Design value**

- Avoids meaningless repeated image generation.
- Tool calls and fallback reasons are visible.
- If image generation fails, the conversation, draft, and reference material are preserved and recovery can continue.

**Visual suggestions**

- Use a horizontal node-flow diagram.
- Don't show the full State fields or every LangGraph node — leave technical details to the appendix.

---

### Page 9 | Once a work is ready, Memory Forge turns issuance into a highlight moment

**Core point**

After a work is generated, Fanora runs a five-dimension analysis and an issuance strategy, so publishing isn't just a mechanical Mint button.

**Five-dimension analysis**

- Originality: 25%
- Visual Quality: 20%
- Fan Emotion: 25%
- Scarcity: 20%
- Community Potential: 10%

**Issuance recommendations**

- Automatically suggests supply, FAN price, and Forge mode.
- The user can adjust the issuance strategy based on the suggestions.
- Stable, Focused, and Legendary modes correspond to different costs and success-rate modifiers.

**Page tagline**

AI is responsible for understanding and suggesting; deterministic rules are responsible for probability, settlement, and outcome.

**Visual suggestions**

- Center the work preview, surrounded by a five-dimension score radar or five score axes.
- Highlight the "quantity / price / mode" issuance recommendation on the right.

---

### Page 10 | Even without going on-chain this time, the story isn't erased

**Core point**

A Forge failure means this attempt didn't move into formal issuance — it doesn't mean the story and work are wiped out.

**Page content**

- Forge currently has only two outcomes: "issuance succeeded" and "issuance failed."
- On failure, the story, preview, analysis, and adjustable issuance strategy are all preserved.
- Each failure adds 1 Memory Fragment.
- 5 Fragments can be redeemed for a Stable credit, 10 for a Focused credit.
- Probability, roll, rules version, and settlement result are all recorded and auditable.

**Product significance**

Turning failure from an asset loss into growth feedback, while keeping a sense of gamified participation.

**Visual suggestions**

- Use a left-right branching diagram: success moves into issuance; failure keeps the work, grants a Fragment, and loops back to the analysis stage.
- Emphasize "failure is recoverable," avoiding a gambling-style visual.

---

### Page 11 | Only confirmed memories move into permanent storage and on-chain ownership

**Core point**

Fanora strictly separates the creative preview from the formal on-chain asset — only successful, validated works get published.

**Publishing path**

```text
Validate the user's own SUCCESS Forge Session
→ Normalize the work image
→ Pin the image to Pinata IPFS
→ Pin the metadata to IPFS
→ Create the ERC-1155 Token Type
→ Mint the creator's first unit
→ Show it in the Gallery / Collection
```

**Page content**

- COS stores community images, templates, reference images, and AI previews.
- IPFS stores the final NFT image and metadata.
- Monad ERC-1155 records the NFT, Badge, and ownership relationships.
- The Gallery supports likes, favorites, and FAN purchases; a purchase failure restores the FAN on-chain.

**Visual suggestions**

- Use one publishing pipeline going from "mutable preview" to "immutable asset."
- Clearly label the differing roles of COS, IPFS, and Monad.

---

### Page 12 | Three minutes, from one check-in to one on-chain work

**Core point**

The demo isn't a page-by-page feature tour — it's one fan story walking the full loop from identity to collecting.

**Demo steps and suggested pacing**

1. **0:00–0:25 | Identity**: connect the wallet, sign in, and show the formal membership card.
2. **0:25–0:50 | Contribution**: complete a check-in or quest, showing the FAN and lifetime-growth change.
3. **0:50–1:45 | Co-creation**: enter NFT Studio, tell the story, select a template and reference images, complete a multi-turn conversation, and generate a preview.
4. **1:45–2:15 | Strategy**: show the five-dimension analysis, RareScore, and supply/price recommendations.
5. **2:15–2:40 | Forge**: select a mode and trigger the determination, explaining both the success and failure paths.
6. **2:40–3:00 | On-chain result**: show IPFS, the Monad minting result, and the work in the Gallery / Collection.

**Demo tips**

- Prepare an already-logged-in wallet and a ready-to-use fan story in advance.
- Also prepare an already-published work, to avoid on-chain or model delays affecting the last step.
- If the live Forge fails, use it as an opportunity to show the Fragment and recovery mechanism, then switch to a preset successful work.

**Visual suggestions**

- Present this page as a timeline, serving as a transition into the live demo.

---

### Page 13 | Let AI keep its imagination, let asset rules stay deterministic

**Core point**

Fanora's key technical principle: AI can flexibly evolve, but asset operations must be deterministic, controlled, and auditable.

**Boundary of responsibility**

| What the AI Agent can do | What the AI Agent cannot do |
| --- | --- |
| Understand the story and emotion | Directly deduct FAN |
| Recommend templates and refine the prompt | Decide or fake a Forge random result |
| Request image generation | Directly write to IPFS |
| Give a score and issuance recommendation | Hold a private key or send a contract transaction |

**Deterministic services handle**

Authentication, balances, transactions, idempotency, probability computation, random determination, IPFS pinning, and Monad transactions.

**Visual suggestions**

- Use a three-layer structure: "creative understanding layer → deterministic domain layer → asset and on-chain layer."
- Draw the security boundary as a clear dividing line.

---

### Page 14 | Every layer has its own role, so every key step can be traced and recovered

**Core point**

The frontend experience, intelligent orchestration, deterministic business logic, and external infrastructure are decoupled from each other, so key processes can gracefully degrade and recover.

**Architecture layers**

- **Presentation layer**: Next.js 15, React 19, RainbowKit, wagmi, viem.
- **API layer**: FastAPI, Pydantic, session and role-based authentication.
- **Intelligent orchestration layer**: LangGraph, the NFT Studio Agent, the fan-profile and content-review Agents.
- **Deterministic domain layer**: membership, community, FAN, Forge, and NFT publishing/purchase services.
- **Adapter and storage layer**: PostgreSQL, COS, Pinata IPFS, the Monad contracts, the LLM / image model.

**Key guarantees**

- FAN, Fragment, rewards, and publishing all use transactions and idempotency keys.
- If the LLM or image model fails, business state is preserved and retries are allowed.
- On Pinata failure, minting never proceeds; on on-chain purchase failure, FAN is restored.
- Private keys and service tokens exist only on the server.

**Visual suggestions**

- Use a five-layer architecture diagram, emphasizing the separation between the intelligence layer and the deterministic domain layer.
- Keep only the core components on this page, avoiding a complete technical inventory.

---

### Page 15 | Keep the high-frequency experience in-app, hand long-term value to Monad

**Core point**

Fanora splits responsibility between on-chain and in-app: high-frequency interaction stays in the database, and final identity and collectibles go onto Monad.

**In-app facts**

- Users, community, quests, check-ins, and the FAN ledger: PostgreSQL.
- Agent conversation state: LangGraph Checkpoint.
- Templates, reference images, and previews: PostgreSQL + COS.
- Forge Session, Attempt, and Fragment: PostgreSQL.

**On-chain facts**

- Formal membership identity: non-transferable ERC-721 SBT.
- NFT, Badge, and collectibles: ERC-1155.
- Final image and metadata: Pinata IPFS.

**Design value**

Keeps Web2's interaction efficiency, while giving key identities and works long-term, verifiable ownership.

**Visual suggestions**

- Use a "high-frequency business / permanent assets" side-by-side comparison.
- The Monad side should show only three categories: SBT, ERC-1155, and transaction proof.

---

### Page 16 | We've connected the last mile from love to on-chain collecting

**Core point**

The current version already covers the full path judges can directly experience, while deliberately avoiding overexpansion at the hackathon stage.

**Already implemented**

- Wallet login, formal membership, on-chain identity, and dynamic membership card.
- Community, quests, check-ins, FAN, levels, leaderboard, and fan profile.
- Database-driven visual templates, multi-turn Agent, Tools, reference images, and multimodal previews.
- Five-dimension analysis, issuance recommendations, three Forge modes, Fragment, and idempotent settlement.
- COS, Pinata IPFS, and the Monad ERC-1155 publishing pipeline.
- Gallery, likes, favorites, FAN purchases, and personal Collection.

**Not part of this round**

- Secondary trading market, cross-chain assets, and DAO governance.
- Fiat payments and legal copyright registration.
- A complete multi-community operations backend.

**Visual suggestions**

- Use a single, fully lit-up main path to represent "end-to-end complete."
- Put out-of-scope items only in a small area at the bottom, without competing with the main narrative.

---

### Page 17 | What Fanora collects isn't just an image — it's "why I love this"

**Core conclusion**

Fanora turns previously scattered, fleeting fan participation into a growable identity, a co-creatable story, and a verifiable digital collectible.

**Three-sentence summary**

- Contribution no longer disappears — it accumulates into identity.
- A story no longer stays a memory — it becomes a dedicated work.
- Collecting is no longer just about trading value — it records real relationships and growth.

**Call to action**

Experience the full closed loop: connect wallet → participate in community → co-create with the Agent → Forge → collect on-chain

**Closing tagline**

Let love be recorded, let identity be recognized, let memories find a home.

**Visual suggestions**

- Use a brand visual from the homepage or Gallery to close.
- Include an on-site demo QR code and project URL: `https://fanora-orpin.vercel.app/`.
- Don't use "Thank You" alone as the closing content.

---

## IV. Alternate Appendix

### Appendix A | Memory Forge Calculation Rules

- Show the weighted RareScore formula.
- Show QualityFactor, SupplyFit, PriceFit, LevelBonus, ModeModifier, and the success-rate range.
- Explain that the probability is bounded between 20% and 95%, and that no Perfect result exists at this range.
- Suited for answering "Is Forge just a random number?" and "How does strategy affect the result?"

### Appendix B | The NFT Studio Agent's LangGraph Nodes

- Show the full node graph: template loading, template Tool, story interview, work draft, image-generation planning, image Tool, and result application.
- Show the six categories of information in State: Conversation, Visual Context, Story State, Artifact Draft, Generation Memory, Tool State.
- Suited for answering "How is multi-turn consistency maintained?" and "How is repeated image generation avoided?"

### Appendix C | Contracts and Deployment Info

- Network: Monad Testnet.
- Chain ID: 10143.
- `FanoraMembershipGateway`: membership activation and payment replay protection.
- `FanoraMembershipIdentity`: non-transferable ERC-721 membership identity.
- `FanoraCollectibles`: ERC-1155 NFTs, Badges, and collectibles.
- The authoritative addresses are in `shared/contracts/monadTestnet.deployment.json`.

### Appendix D | Key Security, Idempotency, and Failure Recovery

- One-time-use challenges and server-side sessions.
- Idempotency keys for FAN, Fragment, quest rewards, and publishing.
- Forge saves probability, roll, rules version, and audit records.
- On Pinata failure, no minting; on Monad failure, nothing is marked as successful.
- Defined fallback boundaries when the LLM, image model, Redis, or observability service is unavailable.

---

## V. Visual and Production Suggestions

### 1. Visual Tone

- Continue the current product's dark purple-black background with fluorescent purple and blue highlights.
- Use warm or gradient colors to emphasize key terms, but no more than one primary accent color per page.
- The visual style should lean toward "digital memory, stage lighting, identity archive," avoiding a financial-trading or speculative-NFT look.

### 2. Layout Principles

- Each page should express one main conclusion; titles should preferably be written as opinion statements.
- Keep body content to 3–5 information points per page; complex details go into the appendix.
- Prefer product screenshots, flow diagrams, and work visuals over dense cards and long tables.
- Use 16:9 uniformly; titles no smaller than 35pt, body text no smaller than 18pt.

### 3. Repository Assets Ready to Use

| Asset | Recommended use |
| --- | --- |
| `docs/image.png` | Community homepage, fan content, and brand atmosphere |
| `docs/image2.png` | AI co-creation value, membership identity, and fan quests |
| `docs/image3.png` | NFT Studio, reference images, multi-turn conversation, preview, and Forge |
| Fanora Logo + Blue-Purple Blend Mark + Monad Logo | Fixed brand area in the top-left of every page; can be enlarged on the cover, architecture, Monad, and Thanks pages |

### 4. Suggested Additional Visuals to Prepare

- The login and wallet-signature page.
- The formal membership card, before/after a tier change.
- FAN ledger changes after a check-in / quest completion.
- Screenshots of the Forge Success, Failed, and Fragment states.
- Side-by-side comparison of IPFS metadata, the Monad transaction, and the finished Gallery listing for the same work.

---

## VI. Live-Demo Fallback Strategy

1. Prepare an already-activated formal-member wallet.
2. Prepare a check-in or quest that can be completed immediately.
3. Prepare a fan story that doesn't involve a real artist's likeness or copyrighted material.
4. Prepare a set of accessible reference images and one validated visual template.
5. Pre-generate at least one usable work, to avoid image-model delays.
6. Prepare one successful Forge work and one failed Forge record.
7. Prepare the published NFT's IPFS URI, Monad transaction, and Gallery page.

---

## VII. Page-by-Page Speaker Notes

> The following content is meant for spoken delivery — it is not recommended to put it all verbatim on the slides. Keep one throughline per page, and pause appropriately at key sentences to give the audience time to absorb the visual.

### Page 1 | Opening

Hi everyone, the project we're presenting is Fanora.

In fandom culture, we often remember a certain show, a certain song, a certain person who's been with us for a long time. But most of this love only ever lives in a single post, a photo, or an account that could vanish at any moment.

So we wanted to do one thing: **let love become identity, let stories become works.**

### Page 2 | Real spending scenario

Before explaining Fanora, I want to first walk through a spending scenario that's easier to relate to.

I have a friend who's been a long-time fan, and she spends money every month on memberships, merchandise, fan-support activities, events, concerts, and content creation. For her, this isn't one-time impulse spending — it's long-term participation.

She's also observed that some shipping-fandom or fan-merchandise projects, when the story, emotion, and community organizing come together, can generate revenue and profit in the hundreds of thousands to over a million range.

So we want the judges to first understand one thing: this isn't a niche hobby — it's a group of users who are already continuously participating, creating, and spending.

### Page 3 | Project introduction

Fanora is an AI co-creation platform connecting fans, stories, and digital collectibles.

We believe that what's truly worth collecting isn't just the final generated image — it's the experience behind it. Every act of participation, interaction, and companionship should become part of a fan's growth journey.

Fanora lets the AI Agent hear these stories, then turns them into dedicated digital memorial works, giving every act of love a unique identity, permanent record, and verifiable value.

### Page 4 | Problem

Today's fans don't lack passion — what they lack is a place that can carry that passion long-term.

We check in, post, create, and attend events, but these contributions are scattered across different platforms. Switch platforms, lose an account, and the experience and honor accumulated over time may disappear with it.

**The problem isn't that fans haven't given — it's that what they've given has never truly belonged to them.**

### Page 5 | Solution

What Fanora does is connect these previously scattered moments together.

A fan starts with community participation, earning FAN and membership growth; those experiences feed into AI co-creation, becoming a dedicated work; the work goes through Memory Forge, then gets preserved and given ownership via IPFS and Monad; finally, collecting and community interaction feed the next round of growth.

It isn't a one-time Mint — it's a fan journey that can keep running.

### Page 6 | Identity and growth

At Fanora, identity isn't obtained by buying a card — it's built up through repeated, real participation.

Check-ins, quests, and community contribution form a FAN ledger and lifetime growth. FAN can be spent, but the love already given is never zeroed out by spending, and the membership tier never regresses.

Ultimately, this growth is carried by a non-transferable on-chain identity — proving not just "I own this," but "I was here, I participated."

### Page 7 | AI co-creation

Most AI creation tools ask just one question: "What do you want to generate?"

Fanora's Agent keeps asking: "Why does this story matter to you? Which moment do you remember? What color, what emotion should it carry?"

It's not casually drawing a picture for the fan — it's working alongside the fan to slowly turn a memory only they understand into a work only they own.

### Page 8 | Agent workflow

True co-creation can't start over from scratch with every sentence.

So we use LangGraph to save History and State, letting the Agent remember the story, style, template, and reference images the user has already confirmed. The system only calls the image model when the user explicitly asks for it, when a first preview is needed, or when the visual direction has truly changed.

This gives creation both continuity and efficiency — avoiding repeated generation and wasted cost on every round of conversation.

### Page 9 | Memory Forge

Once a work is finished, we don't want publishing to end with just a cold Mint button.

Memory Forge understands the work across five dimensions — originality, visual quality, fan emotion, scarcity, and community potential — and gives supply, price, and mode recommendations.

So issuance is no longer just a technical action — it becomes the highlight moment when a work moves from a private memory into a public collectible.

### Page 10 | Failure and Fragment

We also redesigned what failure means.

If a Forge attempt doesn't succeed, the story doesn't disappear, the image isn't destroyed, and the user's previous creative work isn't zeroed out. The work is fully preserved, and the user also gets a Memory Fragment, building toward the next attempt.

**Failure isn't losing the work — it's the memory waiting for a better moment to be issued.**

### Page 11 | On-chain and collecting

Only a work that has passed Forge successfully, and completed ownership and version validation, moves into the formal publishing flow.

The final image and metadata are pinned to IPFS, the Monad ERC-1155 records the work and ownership relationship, and the creator receives the first collectible. After that, the work can enter the Gallery, get liked, favorited, and purchased with FAN.

From this moment on, it's no longer just a preview — it's a digital memorial work with lasting ownership.

### Page 12 | Demo transition

Next, instead of more concept explanation, we'll spend three minutes walking through a fan's complete journey.

From connecting a wallet and completing a check-in, to telling the Agent a story, generating a work, entering Forge, and finally showing up in the Gallery and Collection.

We'd ask you to focus not on any single page, but on how these pages connect into one complete value chain.

### Page 13 | AI and asset boundaries

Fanora lets AI use its imagination, but never hands asset safety over to a model's probability output.

The Agent can understand the story, recommend templates, refine the work, and suggest issuance parameters; but it cannot directly deduct FAN, control the Forge result, hold a private key, or fake an on-chain success.

**Creation can be open; asset operations must be deterministic.** This is the single most important boundary in our entire system.

### Page 14 | System architecture

To hold that boundary, we split the system into clear layers.

The frontend handles a simple, smooth user experience; LangGraph handles intelligent orchestration; domain services handle transactions, permissions, and idempotency; adapters connect to models, storage, and the blockchain.

This way, even if a model times out, image generation fails, or an on-chain transaction goes wrong, the system knows exactly where to stop, what to preserve, and how to recover.

### Page 15 | Why we use Monad

We didn't cram every piece of business logic on-chain.

Community interaction, quests, and FAN are high-frequency behaviors that stay in PostgreSQL to keep things simple and fast; the formal membership identity, NFT, and ownership relationships that truly need long-term verification go onto Monad.

This is our understanding of Web3: not putting things on-chain for its own sake, but handing the value that most needs to be proven and preserved long-term to the chain.

### Page 16 | MVP completeness

Today, Fanora has already completed the end-to-end loop from wallet login, community contribution, and FAN growth, through AI co-creation and Memory Forge, to IPFS and Monad minting and Gallery collecting.

We also deliberately controlled the scope: a secondary market, cross-chain, DAO, and fiat payments aren't the focus of this MVP.

Because at the hackathon stage, what we need to prove first isn't a long feature list — it's that this core path truly works end to end.

### Page 17 | Closing

In the end, what Fanora wants to collect has never been just an image.

What we want to collect is: why I love this, how long I've stayed with it, what I've participated in, and how that love became who I am today.

When contribution can form an identity, when a story can become a work, when a memory can be verified long-term — a fan owns more than just an account, they own a digital journey that truly belongs to them.

**Fanora — let love become identity, let stories become works.**

---

## VIII. Document References

- [Repository Home](../../README.md)
- [Project Overview](../produce/README.md)
- [System Requirements](../produce/SYSTEM_REQUIREMENTS.md)
- [System Architecture](../produce/ARCHITECTURE.md)
- [AI Agent Design](../produce/AI_AGENT_DESIGN.md)
- [Feature Tree](../produce/FUNCTION_TREE.md)
