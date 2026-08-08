# 270728 Team Meeting Notes

## Meeting Basics

**Meeting time:** July 28, 2026

**Meeting topic:** Freeze the Hackathon MVP scope, and clarify the AI co-creation NFT closed loop, the Fan Token benefits logic, and Demo priorities.

**Participants:**

- Product & Tech Lead: responsible for scoping the MVP, technical boundaries, build order, and acceptance criteria.
- Team members: provided feedback on paying fans' willingness to spend, the AI Agent's positioning, Fan Token benefits, mobile experience, and Demo narrative.

> Note: This document is organized from the team's discussion, focusing on recording the directions that reached consensus, items put on hold, and the next development steps.

## Meeting Goals

This meeting focused on confirming:

1. During the Hackathon phase, build only one minimal demonstrable closed loop;
2. Clarify the AI Agent's responsibilities within the product;
3. Clarify the relationship between Fan Token / Badge and fan benefits;
4. Adjust the product narrative and Demo priorities based on real fan feedback;
5. Determine the next five-step development order and final acceptance criteria.

This discussion does not expand into an asset management backend, multiple Creators, multiple Agents, a secondary market, or a complex rarity system — priority is given to keeping the core path stable.

## One-Sentence MVP

**A fan selects an official asset pack and visual style, describes their own story through conversation, spends FAN to generate an NFT draft, and after confirmation it is automatically published as a limited-edition NFT on Monad.**

Only this one closed loop is being built.

## Full User Flow

1. The user enters the "AI Co-Creation NFT" page.
2. Selects an official asset pack.
3. Selects a visual style.
4. The Agent asks what story the user wants to express.
5. The right panel organizes a creative summary in real time.
6. The user confirms "spend 10 FAN to generate."
7. The AI generates the NFT image, name, description, and attribute tags.
8. The user can edit the text, or spend FAN again to regenerate the image.
9. The user sets the supply and price.
10. The user checks the asset and copyright declaration.
11. Clicks "Confirm and Publish."
12. The backend automatically uploads to IPFS, creates an ERC-1155, and shows the transaction progress and final link.

## Page Design

It's recommended to rework the existing `/collections/create` page — not turn it into a pure chat page, but a three-part creative workbench.

| Area | Content | Purpose |
| --- | --- | --- |
| Left: Creative conversation | The Agent asks one question at a time — e.g. which fan memory to record, what emotion to express, what specific elements must appear | Lowers the creative barrier and guides the user to articulate their story clearly |
| Middle: Assets & style | Official asset packs, visual styles, color schemes, optional reference images | Ensures the work stays within official visual and copyright boundaries |
| Right: Real-time NFT preview | Current image, name, description, attributes, supply, price, FAN spent this session, user's remaining FAN | Lets the user always know what they're about to generate and publish |

On mobile, this is shown as a step-by-step flow of "Select → Converse → Preview & Confirm," matching the mobile-first usage habits of domestic fan users.

## Agent Responsibility Boundaries

The meeting made clear: don't make the Agent responsible for everything. LangGraph is only responsible for the creative part; deterministic business processes are handled by backend services.

### LangGraph is responsible for

1. Reading the user's requirements;
2. Retrieving asset packs;
3. Organizing the creative brief;
4. Orchestrating the image-generation prompt;
5. Generating the name and description;
6. Generating the image;
7. Content and quality checks;
8. Saving the draft.

### Backend services are responsible for

1. FAN deduction and refunds;
2. Supply and price validation;
3. IPFS upload;
4. ERC-1155 publishing;
5. Transaction retries and status recording.

On-chain publishing is not placed inside the Agent node. The Agent generates the draft; after the user confirms, the publishing service executes it.

## FAN Deduction Mechanism

The first version adopts "pre-deduct → settle → refund."

| Scenario | Rule |
| --- | --- |
| First-time experience | Free |
| Subsequent generation | Each generation costs 10 FAN |
| Regenerate image | Another 10 FAN deducted |
| Edit name and description | Free |
| Daily limit | Up to 3 times per day |
| Generation failure | Automatic refund on AI, network, or server-side failure |
| Duplicate-submission protection | The same request ID can only be charged once |
| Concurrency limit | A single user can have only one generation task at a time |

## First-Version Backend API Direction

Extend the existing NFT Creation Agent as much as possible, rather than rewriting it from scratch. The following capabilities need to be supported:

1. Fetching asset packs and visual styles;
2. Creating a creative session;
3. Saving the conversation and creative summary;
4. Confirming and starting generation;
5. Querying generation status;
6. Editing the generated result;
7. Confirming and publishing;
8. Querying IPFS and on-chain publishing progress.

Unified status flow:

```text
collecting
→ ready
→ generating
→ draft_ready
→ confirmed
→ uploading
→ publishing
→ published
```

Exceptions move into `failed`, along with a record of whether a refund has already been issued.

## First-Version Asset Library

The first version does not build an asset management backend; instead, prepare one fixed asset pack: the **Concert Memorial Series**.

The asset pack includes:

1. 5–10 licensed images;
2. Logo and decorative elements;
3. Official color scheme;
4. Usage restrictions;
5. Three prompt templates;
6. Three visual styles.

The purpose of the asset library isn't to let the AI pick images at random, but to give generated results a unified official visual identity and copyright boundary.

## User Feedback Summary

The team interviewed several high-spending fans, and the feedback was fairly consistent.

| Feedback | Meaning | Impact on the product |
| --- | --- | --- |
| What users are genuinely willing to pay for is Fan Club benefits, not the NFT itself | Users care more about priority ticket purchase, exclusive content, exclusive merchandise, and meet-and-greet eligibility | Fan Token / Badge needs to be tied to benefits for the business logic to work |
| Only a minority of deeply engaged fans have real creative desire | Ordinary fans lean more toward participating, collecting, and consuming content | AI creation isn't aimed at every user — it serves fanfic creators, "CP" (ship) fans, fan-support stations, and other deeply engaged creators |
| Domestic fans are mobile-first | Domestic users are used to Weibo Super Topics, Japan leans toward Fan Club, Korea has voting apps | The web demo can be kept, but interactions need to be designed around mobile habits |

## Product Positioning Consensus

### Positioning of the AI Agent

The AI Agent isn't meant for every fan to use for generating works — it's meant to serve the minority of deeply engaged fans who want to create, helping lower the barrier to creation.

Deeply engaged fans can be further broken down into:

- Fanfic creators;
- "CP" (ship) fans;
- Fan-support stations;
- Core fans who are already continuously producing content.

The main behavior of ordinary fans is buying valuable NFTs and memorabilia created by deeply engaged fans through Post and Gallery.

### Positioning of Fan Token

Fan Token needs to be tied to benefits. In the short-term Demo, we can assume the Fanora community is itself the official community, and add more content related to fan benefits in Quests and Community.

Benefits worth emphasizing include:

- Priority ticket purchase;
- Exclusive content;
- Exclusive merchandise;
- Meet-and-greet eligibility;
- Official community identity;
- Creative permissions or higher-tier publishing eligibility.

### Demo Rules

In a real product, creative permissions could be restricted to higher-tier fans to prevent community content from spiraling out of control.

During the Hackathon Demo phase, strict tier limits are temporarily not enforced, allowing judges and voting users to experience publishing an NFT by spending 10 FAN, to keep the demo running smoothly.

## Web3 Narrative Consensus

The core message that emerged from this discussion:

**Turn a fan's love into a verifiable, unremovable asset.**

The meeting first needed to honestly acknowledge: community, quests, and AI image generation themselves don't require Web3. There are already many fan platforms, voting platforms, membership systems, merchandise stores, and AI creation tools on the market.

You can think of the current market as many Italian restaurants on the same street. Everyone can serve Italian food, but the service is very fragmented: some restaurants only serve appetizers, some only serve entrées, some only serve desserts. To have a complete meal, a user has to switch back and forth between different restaurants; each restaurant also has its own account, points, and stored-value card, none of which interoperate with each other.

Fans today are the same way:

1. They post and cheer on social platforms;
2. They complete tasks in voting apps;
3. They buy memberships in the official Fan Club;
4. They buy merchandise on other platforms;
5. They use yet another AI tool to create content.

The problem isn't that the market lacks these tools — it's that these platforms can't collectively recognize who she is. Contributions she has accumulated for years on one platform have to essentially start over on another.

Fanora doesn't need to replace all these platforms — instead, it provides a complete "fan bundle" and a unified membership credential:

- AI is responsible for recognizing different fans' needs, reviewing contributions, and assisting with creation;
- Monad is responsible for connecting fragmented contributions into one verifiable identity;
- FAN, Badges, works, and benefits are all placed within the same rule set.

This way, fans don't need to re-prove themselves on every platform, and artists, ticketing, merchandise, and event partners can also offer different services based on the same identity.

So, Fanora's value isn't that the market lacks other "restaurants" — it's that there's currently no system that can connect different services and cover fans' different growth stages with a unified membership and contribution system.

Web2 can also do community, check-ins, and points, but most of that is platform data. You can think of Web2 as the restaurant's own stored-value card: the balance, points, and membership tier all live on the restaurant's own computer. Once the restaurant closes, those records may disappear along with it. Once a platform disappears, gets switched, or an account gets restricted, the identity, contributions, and benefits a user has accumulated over years are lost.

Fanora, on the other hand, puts Badges, FAN, and work ownership into the user's own wallet, recorded on Monad. Even if Fanora stops operating, users can still prove what they own, and other partners can continue to read and recognize these credentials.

At the same time, we need to avoid overpromising: Web3 cannot guarantee that assets will always hold value. What it guarantees is that the record and ownership don't depend on Fanora — not that artist benefits, redemption value, or market prices will exist forever.

Fanfic creation already has decentralized characteristics that naturally align with the decentralized logic of Web3. Fanora's value isn't about forcibly putting every fan action on-chain — it's about letting the truly important fan identity, contributions, and memorabilia be held and verified by the user.

The final product positioning can be summarized as:

**Fanora = Web2-level usability + AI-powered services + Web3 ownership and verification.**

## Tiered Fan Needs

Fans at different tiers need different services. Fanora needs to cover the fan growth path, rather than explaining every user with the same feature.

| Fan type | Core need | Corresponding Fanora capability |
| --- | --- | --- |
| Ordinary fans | Content, community, and membership benefits | Post, Gallery, community interaction, Fan Club benefit display |
| Active fans | Quests, points, and levels | Quests, FAN, Badge, contribution records |
| Deeply engaged fans | Priority ticket purchase, exclusive merchandise, and event eligibility | High-tier Badges, benefit unlocks, Fan Token thresholds |
| Fanfic creators | Creative tools, work display, and revenue opportunities | AI co-creation NFTs, Gallery publishing, limited collections and trading |

## Discussion Filtering

| Direction | Current assessment | Handling |
| --- | --- | --- |
| AI co-creation NFT closed loop | Best represents Web3 x AI Agent, and is the main Hackathon thread | Prioritize completing this round |
| Fan Token benefit binding | Key to making the business logic work | Reinforce in the Demo narrative, Quests, and Community |
| Ordinary fan content consumption | An important part of community activity and business conversion | Keep Post, Gallery purchase, and collection logic |
| High-tier creative permissions | Needed for the real product, but raises the Demo bar | Hold off for the Demo |
| Asset management backend | Doesn't affect the main closed loop | Not being built for now |
| Multiple Creators / multiple Agents | Scope too large | Not being built for now |
| Secondary market / complex rarity | Doesn't affect the two-minute demo goal | Not being built for now |

## Final Decision

During the Hackathon phase, development and demo will focus on only one path:

**A new user starts by selecting an official asset pack, tells their personal fan story through the AI Agent, spends FAN to generate an NFT draft, and after confirmation, publishes it to Monad and sees the work in the Gallery.**

Other features serve only as background narrative or future planning, and won't compete for the main closed loop's development resources.

## Five-Step Development Order

| Stage | Task | Completion criteria |
| --- | --- | --- |
| Step 1: Freeze the flow | Get the existing NFT Creation Agent working end-to-end; confirm whether the current image-generation API is usable; sketch page wireframes; prepare the first asset pack and three styles | The team reaches agreement on the MVP closed loop and page structure |
| Step 2: Complete the creation UI | Asset cards; style selection; conversation area; right-side real-time preview; pre-generation confirmation modal | The user can walk the entire flow up to the generation confirmation |
| Step 3: Complete the Agent and billing | Asset retrieval; prompt orchestration; image and metadata generation; FAN pre-deduction, settlement, failure refunds; generation status and duplicate-submission protection | The user can reliably generate an NFT draft |
| Step 4: Wire up publishing | User edits and final confirmation; IPFS upload; ERC-1155 publishing; publishing progress and error recovery; Monad explorer link | After confirming, the user can see the on-chain publishing result |
| Step 5: Polish the Demo | Clean up test data; add generation animation and success feedback; prepare a stable demo account; prepare fallback results for AI and on-chain failures; fully rehearse the two-minute presentation | The two-minute demo is stable, clear, and repeatable |

## Next Actions and Owners

| Action | Owner | Completion criteria | Priority |
| --- | --- | --- | --- |
| Freeze the AI co-creation NFT MVP flow | Product & Tech Lead | Documentation and team alignment unified, keeping only one main closed loop | High |
| Review the existing NFT Creation Agent | Tech Lead | Confirm what can be reused, the status of the image-generation API, and which APIs still need to be added | High |
| Rework the `/collections/create` page wireframe | Frontend Lead | Produce a left-center-right three-part desktop version and a step-by-step mobile version | High |
| Prepare the "Concert Memorial Series" asset pack | Product / Design Lead | Fixed assets, styles, color scheme, prompt templates, and usage restrictions ready for generation | High |
| Design the FAN billing and refund states | Backend Lead | Pre-deduction, settlement, refund, duplicate-submission protection, and daily limit rules clearly defined | High |
| Organize the Demo narrative | Product Lead | Able to clearly explain AI creation, Fan Token benefits, and the value of Web3 ownership | Medium |
| Reinforce Quests / Community benefit content | Product / Frontend Lead | Pages clearly reflect the connection between Fan Token and fan benefits | Medium |

## Risks and Constraints

- The AI creation path must not compromise the determinism of the publishing path — publishing must be controlled by backend services.
- Billing must support failure refunds and request deduplication, to avoid users repeatedly losing FAN.
- The Demo won't implement complex permissions for now, but the narrative needs to explain that the real product will restrict creation to higher-tier fans.
- Mobile experience needs to be considered early on — it shouldn't just be a wide desktop layout.
- If image generation or on-chain publishing is unstable, fallback results need to be prepared so external services don't derail the live demo.

## Final Acceptance Criteria

Only one thing matters:

**Can a new user, within two minutes, go from selecting an asset to generating an NFT with a personal story, and after confirming, see it appear in the Gallery and on Monad on-chain?**

If this path isn't stable, don't build out the asset backend, multiple Creators, multiple Agents, secondary market, or a complex rarity system first.
