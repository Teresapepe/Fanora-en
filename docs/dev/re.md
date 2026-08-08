# Fanora User Problems, Comparable Products, and Risk Research

> Purpose: to help the team decide whether Fanora is worth continuing into Week 4, and to provide a basis for further development, demo polish, and product positioning.
> Research date: 2026-07-25

## 1. Problems Faced by Target Users

Fanora's target users mainly fall into two groups: creators, artists, event organizers, or community operators who want to run fan relationships for the long term; and core fans who are willing to participate in tasks, interactions, check-ins, and collecting commemorative assets in exchange for identity recognition.

The core problems facing target users today can be summarized as:

1. Creators find it hard to identify and retain their truly core fans. Traditional platforms mostly surface immediate metrics like likes, plays, and comments, but this data is scattered across different platforms and is easily distorted by recommendation algorithms, trending cycles, and bot activity. Creators struggle to tell who their long-term supporters are, who genuinely participated in events, and who deserves higher-tier benefits.
2. Fan contributions lack a durable, verifiable identity record. Many fans' check-ins, interactions, offline participation, content co-creation, and early support stay locked within a single platform — once platform rules change, an account migrates, or an activity ends, the contribution record is hard to preserve and hard to turn into a displayable identity asset.
3. Existing fan-operation approaches are either too centralized or have too high a Web3 barrier to entry. WeChat groups, Discord, membership communities, and points malls can support operations, but identity and benefits mostly depend on the platform's own backend; Fan Tokens, NFTs, and on-chain membership can provide verifiable credentials, but users often need to understand concepts like wallets, gas, contracts, and private keys, which raises the conversion cost.
4. Creators face heavy ongoing operational pressure. Fan tasks, content moderation, point rules, reward distribution, event verification, and membership benefit maintenance all require operational investment, and small teams struggle to sustain a complex backend long-term.

What Fanora is trying to solve is "how fan contributions get recorded, verified, tiered, and turned into a displayable identity" — not simply building yet another content community or NFT marketplace.

## 2. Evidence for the Problem

### Evidence 1: The creator economy is growing fast, but creator success and retention are not easy

MBO Partners' Creator Economy Trends Report 2024 notes that close to half of independent creators believe succeeding in the creator economy is difficult, and around 40% report struggling with burnout. This suggests creators need not just content-production tools, but also more effective fan-relationship and operations tools.

Source: https://www.mbopartners.com/state-of-independence/creator-economy-report

Implication for Fanora: if the product can help creators automatically identify core fans, generate tasks, record contributions, and distribute benefits, it can reduce some of this repetitive operational burden.

### Evidence 2: Platform dependence and algorithm changes affect the creator-fan relationship

Center Forward's material on the creator/influencer economy notes that competing across multiple platforms can help creators reach different audiences and reduce dependence on any single algorithm or company. Odin Law also discusses creators' platform dependence from a legal and business-risk perspective, and the importance of building more direct audience relationships.

Sources:

- https://center-forward.org/wp-content/uploads/2024/11/FINAL_-Creator_Influencer-Economy.docx.pdf
- https://odinlaw.com/blog-platform-dependence-risks-for-creators/

Implication for Fanora: Fanora should not just be an in-app points system — it should emphasize "aggregating behavior across platforms" and "an identity credential the user actually owns." Even if the MVP starts with a single community, the product narrative should still point toward reducing platform dependence.

### Evidence 3: Fan Tokens have already been shown to boost fan engagement, but also expose financialization risk

Socios.com positions Fan Tokens as a fan-engagement and rewards application, offering voting, points, rewards, and exclusive experiences. Altman Solon's analysis of Web3 fan engagement in sports also notes that Fan Tokens can be used for voting and fan benefits. A 2024 study on blockchain-based fan token voting, based on a sample of 3,576 votes, found that a fan token poll averaged about 4,003 participants, roughly 50% of token holders — suggesting tokenized engagement does provide some boost to participation.

Sources:

- https://www.socios.com/
- https://www.altmansolon.com/thought-leadership/leveraging-web3-sports-fan-engagement
- https://arxiv.org/abs/2404.08906

At the same time, academic discussion of fan tokens also points out that some fan token mechanisms can carry gambling- or speculation-like characteristics, warranting caution against over-financialization.

Source: https://pmc.ncbi.nlm.nih.gov/articles/PMC10175924/

Implication for Fanora: Fanora can draw on Fan Tokens' engagement incentives, but the MVP should avoid turning the Fan Token into a tradable financial asset. The current project's approach — treating FAN as an in-app point and making membership identity a non-transferable ERC-721 — is the more prudent direction.

### Evidence 4: Fan loyalty and creator influence genuinely drive real behavior

A 2024 study on livestream content and gaming behavior found that an increase in livestream watch time led to a subsequent increase in gameplay time, with the effect more pronounced for micro-streamers. This suggests that genuine fan interaction within small or vertical creator communities has real value, not just a vanity metric.

Source: https://arxiv.org/abs/2411.01103

Implication for Fanora: Fanora's early goal need not be serving mega-celebrities — it can first serve small, vertical creator communities with high interaction density, since these communities have a stronger need to identify high-quality fans and it's easier to verify task contributions there.

## 3. Comparable Products or Existing Solutions

### 3.1 Socios.com / Chiliz Fan Tokens

Socios.com is a relatively mature Fan Token product, mainly serving sports clubs and the fan economy. Users can buy or hold Fan Tokens to participate in voting, earn rewards, unlock experiences, and build an interactive relationship with their team.

What Fanora can borrow:

- Using a token or points to express fan engagement.
- Using voting, tasks, rewards, and exclusive experiences to boost the sense of participation.
- Turning fans from passive viewers into community participants.

What Fanora needs to avoid:

- Over-emphasizing token price and speculative returns.
- Requiring users to buy an asset first before they can understand the product's value.
- Benefits design that stops at voting, without forming long-term identity growth.

### 3.2 Galxe / Zealy / Guild-Style Task and Identity Platforms

This category of product is commonly used for Web3 project growth, offering tasks, credentials, points, role thresholds, and community identity verification. Users complete on-chain or social tasks and receive points, an NFT, a Discord role, or whitelist eligibility.

What Fanora can borrow:

- Using a task system to lower the barrier to participation.
- Using credentials and points to record user contributions.
- Using automated verification to reduce manual operations cost.

Fanora's differentiation opportunity:

- Focusing more specifically on the fan economy and creator communities, rather than generic Web3 growth tasks.
- Combining an AI fan profile, membership levels, a non-transferable identity NFT, and commemorative assets together.
- Emphasizing a long-term fan identity, rather than a one-off airdrop task.

## 4. Risks the Project May Face

1. Web3 usability barrier risk. Wallet connection, signing, chain switching, transaction confirmation, gas, and RPC failures all affect conversion for ordinary fans. If a user just wants to support a creator they like, a complex on-chain flow may drive them away.
2. Over-financialization and compliance risk. If users come to see the Fan Token as an investable asset, or if membership/NFT benefit promises are overstated, this could bring regulatory, compliance, and reputational risk. The project needs to consistently hold the line that FAN is an in-app point and membership identity is proof of contribution, with no promise of returns.
3. Cold-start risk. Without real creators and real fan behavior, levels, profiles, and NFT value will feel hollow. The demo needs sufficiently realistic tasks, posts, identity data, and user stories.
4. Anti-cheating and content-moderation risk. Task rewards incentivize task farming, duplicate submissions, low-quality content, and bot behavior. If points directly affect identity level, stricter review, rate limiting, and anomaly detection are needed.
5. Operational stability risk. The project spans a Vercel frontend, a Railway backend, PostgreSQL, Monad RPC, Pinata, WalletConnect, and OpenAI/compatible models; this multi-service dependency brings risk around deployment, environment variables, CORS, and external API timeouts.
6. Scope-creep risk. Fanora already spans community, tasks, points, AI profiling, membership, NFTs, and on-chain contracts; if Week 4 keeps expanding scope, the demo's main storyline can easily become unclear.

## 5. Recommendations for the Team

1. Week 4 should focus on one single, most-complete demo storyline, without expanding features further. The suggested storyline: enter the homepage -> connect wallet -> join membership -> complete a fan task -> earn FAN -> view level/membership card/NFT. Other capabilities should only appear as supporting material.
2. Lower the Web3 mental burden. Frontend copy should say less about "contract, transaction, gas, ABI," and more about "identity, contribution, membership card, commemorative asset." On-chain steps should appear only when strictly necessary, with clear loading, failure-retry, and status feedback.
3. Strengthen the "non-financialized fan identity" positioning. Within the MVP, FAN should keep its in-app point character, the membership identity NFT should emphasize non-transferability and proof of contribution, and NFT rewards should emphasize commemoration, identity, and a record of participation — not price and hype.
4. Prepare more realistic demo data. Prepare at least one creator scenario, 3–5 fan tasks, a handful of posts/comments, users at different levels, and 2–3 NFT/Badge examples, so judges can understand the product's value within three minutes.
5. Turn deployment and troubleshooting into stable documentation. Continue maintaining the Vercel/Railway environment variable checklist, CORS domains, health checks, database migrations, and external service keys, to avoid a configuration issue disrupting the demo on the day.

## 6. Conclusion

The recommendation is for the team to continue into the Week 4 Hackathon, but with the goal shifted from "keep building more features" to "clearly tell Fanora's core loop, run it stably, and demo it smoothly." The research shows that creators genuinely face problems around retaining fans, platform dependence, operational pressure, and identifying core fans; Fan Tokens and task platforms have also demonstrated real demand for tokenized engagement. But Fanora must keep financialization risk and product complexity under control, and focus on long-term fan identity, proof of contribution, and an understandable user experience.
