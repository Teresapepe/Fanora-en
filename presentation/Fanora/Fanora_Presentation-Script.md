# Fanora Presentation Script

## Page 1 · Cover

Hi everyone, we're Fanora. Our project wants to solve a very simple problem that's persisted in fan communities for a long time: a lot of love is genuinely real and lasting, but it usually only lives in a single check-in, a single post, a single screenshot — and eventually ends up scattered across different platforms. Fanora wants to connect these acts of participation and these stories, letting love become an identity that can be recognized, and letting stories become works that can be co-created, collected, and preserved long-term.

This time, our MVP focuses on combining AI Agents with Web3: using AI to understand fan stories, and using Web3 to carry identity, contribution, and the final work's ownership. Our team members are 软软的冬天, 刘灿, xadrainMH, Jiayee Wu, and teresa wu.

## Page 2 · Project Introduction

What Fanora connects is three stages: participation, story, and work. The check-ins, interactions, quests, and companionship a fan does every day used to just be a behavior record on a platform. But on Fanora, these actions feed into a longer chain.

The first step is participation, the second step is turning the experience, emotion, and scene behind that participation into a story, and the third step is turning the story into a dedicated, iterable, verifiable digital memento. In other words, we're not just building an NFT generator — we want to turn a fan's contribution into a memory that can keep growing.

## Page 3 · Problem

The problem we see is: fans keep giving, but the value often disappears when platforms switch. Take a daily check-in, a long post, a photo from a show, a fan quest, a favorite record, or a community interaction — each has meaning on its own, but they've never really been connected to each other.

The result is scattered contribution, broken growth, and forgotten stories. It's not that fans haven't contributed — it's that these contributions have never been understood, recorded, and preserved long-term. What Fanora wants to do is reorganize these scattered actions into identity, story, and assets.

## Page 4 · Product Closed Loop

Fanora's core is one closed loop. A user starts with community contribution, earning FAN and membership growth; when a user wants to turn some experience into a memento, they can enter the AI Agent co-creation flow; once the work matures, it enters Memory Forge; on success, it's preserved and put on-chain via IPFS and Monad, and finally enters the Gallery to be shown and collected.

There are six key nodes here, corresponding to three layers of value behind them: the experience layer, the creation layer, and the asset layer. We want to keep Web2's simplicity, so users don't need to understand complex on-chain operations; at the same time, AI provides personalized creative capability, and Web3 provides long-term verification and digital ownership.

## Page 5 · Identity and Growth

At Fanora, identity isn't bought — it's built up through repeated participation. Users earn FAN through check-ins, quests, and interactions; the system simultaneously records the current balance and the lifetime accumulated contribution. This way, a user spending FAN never causes their identity to regress, because their tier is based on long-term contribution, not a short-term balance.

Once a user becomes a formal member, they can also get an on-chain identity. This identity is a non-transferable SBT, representing the user's real participation relationship within the community. What we want to emphasize is: fan identity should come from sustained contribution, not a one-time purchase.

## Page 6 · AI Co-Creation

Fanora's AI doesn't just draw a picture. What we care about more is: can the AI actually understand a story? A user doesn't just type one random prompt and finish — instead, through a multi-turn conversation, they gradually spell out the experience, emotion, scene, and symbolic elements.

The Agent continuously maintains History and State, so the creative process never loses direction. It generates a draft by combining the template, reference images, and the user's story, and only calls the image-generation tool once conditions are ready. A work generated this way feels more like a memento grown out of the fan's own experience, rather than a random image.

## Page 7 · Agent Workflow

This page shows the LangGraph workflow. True co-creation isn't a single prompt — it's an ongoing conversation. The flow starts by loading the visual template, then understands the user's story, generates a structured work draft, and then decides whether image generation is needed. If it is, it calls a controlled image Tool, and finally saves the new State and Tool Trace.

We designed three conditions that trigger image generation: first, the user explicitly asks to generate an image; second, if there's still no preview by the second round, the system falls back to generating a first image; third, once the template, style, reference images, or core prompt have matured, a meaningfully changed generation happens. This avoids meaningless repeated generation, and preserves the conversation, draft, and reference material on failure.

## Page 8 · Memory Forge

Once a work is ready, issuing it should also be a highlight moment. Memory Forge runs a five-dimension analysis on the work, covering originality, visual quality, fan emotion, scarcity, and community potential. Based on these dimensions, the system gives issuance recommendations — things like supply quantity, FAN price, and the Stable, Focused, or Legendary mode.

The boundary here matters: AI handles understanding and suggestions, but deterministic rules handle probability, settlement, and the outcome. In other words, AI can help the user make better creative and strategic choices, but the key asset-related steps must be computable, auditable, and recoverable.

## Page 9 · Recoverable Failure

Forge doesn't succeed every time, but failure shouldn't zero out the story. If Forge succeeds, the work moves into the formal issuance path: IPFS, ERC-1155, then into the Gallery. If it fails, the work, story, preview, analysis, strategy, and audit record are all preserved, and the user also gets a Memory Fragment.

These Fragments can later be redeemed for credit toward different modes — for example, 5 for a Stable credit, 10 for a Focused credit. We wanted to turn failure from an asset loss into growth feedback, while keeping the gamified sense of participation.

## Page 10 · Publishing Pipeline

Going from preview to permanent asset requires strict validation in between. Only confirmed memories move into permanent storage and on-chain ownership. The flow first validates the user's own successful Forge Session, then normalizes the work image, then pins the image and metadata via Pinata, then creates the ERC-1155 Token Type, and finally mints the first unit and enters the Gallery.

Here we separate the responsibilities of different systems: COS handles community images, templates, reference images, and AI previews; IPFS handles the final NFT image and metadata; Monad handles the NFT, Badge, ownership, and transaction proof. A creative preview can change, but the formal asset must be validated, pinned, and traceable.

## Page 11 · Three-Minute Demo

For the live demo, we'll run an end-to-end flow in three minutes. First is identity: wallet login and the formal membership card. Then contribution: check-in, quests, and FAN growth. Then we move into the core co-creation step: telling the story, selecting a template, having a multi-turn conversation, and generating a preview.

After that, we'll show the five-dimension analysis and issuance recommendation, then move into Forge, demoing the mode selection and either a success or failure result. Finally, we'll show the on-chain result, including IPFS, Monad, and the Gallery. If the live Forge fails, we won't treat it as an accident — we'll use it as an opportunity to show the Fragment and recovery mechanism, then switch to a preset successful work.

## Page 12 · AI and Deterministic Boundaries

Fanora's design principle is: let AI keep its imagination, let asset rules stay deterministic. The AI Agent can understand the story and emotion, recommend templates, refine the prompt, request image generation, and give scores and issuance recommendations.

But the AI Agent cannot directly deduct FAN, cannot decide or fake a Forge random result, cannot directly write to IPFS, and cannot hold a private key or send a contract transaction. Deterministic services handle authentication, balances, transactions, idempotency, probability, random determination, IPFS pinning, and Monad transactions. This is how we keep both AI's creativity and the asset system's trustworthiness at the same time.

## Page 13 · System Architecture

For the system architecture, we use a bottom-up layered diagram to explain it. The bottom layer is Data & Model Store, handling PostgreSQL, Pinata, COS, Monad, and the underlying LLM and image-generation model capabilities. Above that is the core business logic and deterministic domain services, handling membership, community, FAN, Forge, and NFT publishing/purchasing — the business that must settle reliably.

The middle layer is Intelligent Orchestration, i.e. LangGraph-based Agent orchestration, handling the NFT Studio Agent, user profiling, and the review Agent. Above that is the API, authentication, and connection hub layer, built on FastAPI and Pydantic, providing reliable endpoints, role control, and secure connections. At the top is the Presentation Layer — the web application layer users actually see. Key guarantees include transactions and idempotency, preserving state on model failure, no minting on Pinata failure, restoring FAN on on-chain failure, and private keys living only on the server.

## Page 14 · On-Chain and In-App Division of Labor

We don't put everything on-chain. High-frequency business stays in-app; long-term value goes to Monad. In-app facts include users, community, quests, check-ins, and the FAN ledger, Agent conversation state and checkpoints, and templates, reference images, previews, and Forge Sessions.

On-chain facts include the formal membership identity, NFT, Badge, collectibles, and the final image and metadata. This division of labor preserves Web2's interaction efficiency, while giving key identities and works long-term, verifiable ownership.

## Page 15 · Delivered

Right now, our MVP has already connected the last mile from love to on-chain collecting. The complete path includes identity, contribution, AI co-creation, Forge, IPFS + Monad, and the Gallery.

What's already implemented includes: wallet login, formal membership, on-chain identity, and dynamic membership card; community, quests, check-ins, FAN, tiers, leaderboard, and fan profile; database-driven templates, multi-turn Agent, Tools, reference images, and multimodal previews; five-dimension analysis, three Forge modes, Fragment, and idempotent settlement; the COS, Pinata IPFS, and Monad ERC-1155 publishing pipeline; and the Gallery, interactions, FAN purchases, and personal Collection.

This time, we deliberately didn't build a secondary trading market, cross-chain assets, DAO governance, fiat payments, legally binding copyright registration, or a complete multi-community operations backend. We wanted to get the core closed loop fully right first.

## Page 16 · Closing

Finally, we want to return to Fanora's most core value: what we collect isn't just an image — it's "why I love this." Contribution no longer disappears — it accumulates into identity; a story no longer stays a memory — it becomes a dedicated work; and collecting is no longer just about trading value — it records real relationships and growth.

Fanora's path is: connect your wallet, participate in the community, co-create with the Agent, enter Forge, and finally collect it on-chain. We hope to let love be recorded, let identity be recognized, and let memories find a home.

## Page 17 · Thanks

Thank you all for watching. What Fanora wants to do isn't simply move the fan economy onto the blockchain — it's to give real participation, stories, and emotion a more lasting container.

We'd also like to thank our team members: 软软的冬天, 刘灿, xadrainMH, Jiayee Wu, and teresa wu. We'd love for you to try Fanora, and we welcome your suggestions.

## Page 18 · Appendix A: Forge Rules

This page supplements the Forge rules. Forge isn't just pressing a random-number button — it's an auditable strategy influencing probability. The success probability is jointly determined by a base value, QualityFactor, SupplyFit, PriceFit, LevelBonus, and ModeModifier, ultimately clamped between 20% and 95%.

The RareScore's five-dimension weights are: originality 25%, visual quality 20%, fan emotion 25%, scarcity 20%, community potential 10%. The three modes correspond to different risk and cost levels: Stable is steadier, Focused balances cost and modifiers, and Legendary leans more into high risk and a rare-outcome narrative. Every attempt records the probability, roll, rules version, and settlement result.

## Page 19 · Appendix B: LangGraph

This page supplements the NFT Studio Agent's internal structure. Multi-turn consistency comes from traceable nodes, not from cramming everything into a single prompt. The full flow includes template loading, the template Tool, the story interview, the work draft, image-generation planning, the image Tool, and result application.

The State stores six categories of information: Conversation, Visual Context, Story State, Artifact Draft, Generation Memory, and Tool State. LangGraph saves History and State, and Tool calls, fallback reasons, and result application all leave a Trace. This is the key to keeping the co-creation process recoverable and traceable.

## Page 20 · Appendix C: Contracts and Deployment

On-chain only carries key identities, collectibles, and ownership relationships. We use Monad Testnet, Chain ID 10143. The contracts include FanoraMembershipGateway, FanoraMembershipIdentity, and FanoraCollectibles.

Among them, Gateway handles membership activation and payment replay protection, MembershipIdentity handles the non-transferable ERC-721 membership identity, and Collectibles handles ERC-1155 NFTs, Badges, and collectibles. The deployment addresses come from shared/contracts/monadTestnet.deployment.json. Private keys and service tokens exist only on the server, and on-chain transactions are initiated and confirmed by deterministic services.

## Page 21 · Appendix D: Safety and Recovery

Finally, safety and recovery mechanisms. Key asset operations must be idempotent, auditable, and recoverable. For example, wallet login uses a one-time-use challenge and a server-side session, to avoid creating an identity twice. Quests, FAN, and Fragments use transactions and idempotency keys, ensuring rewards are never duplicated and balances stay consistent.

Forge saves the probability, roll, rules version, and settlement result, so even a failure preserves the work and yields recovery feedback. The IPFS and Monad publishing pipeline requires Pinata to succeed before minting; if the chain fails, state rolls back rather than marking a fake success, and a purchase failure also restores the buyer's FAN. For external dependencies like the LLM, the image model, or Redis, we've also defined fallback boundaries and retry entry points. AI can fail, external services can time out, but asset facts can never be ambiguous.
