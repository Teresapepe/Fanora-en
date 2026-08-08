# Fanora Week 3 Team and Individual Retrospective

> Project: Fanora Protocol
> Retrospective date: 2026-07-23
> Current team: Ouming Hai is the confirmed member; other collaborator roles are still being recruited

## Team Submission

### Team decision: continue into Week 4, while adjusting scope and collaboration approach

The team decided to continue into the Week 4 Hackathon. Fanora already has a runnable frontend, backend, AI Agent, database, and Monad Testnet contracts, and has formed a demoable core business flow; continuing to invest can further validate the product's value.

However, there is currently only one confirmed member, the originally planned Week 3 testing with at least three external testers has not yet been completed, and there are still gaps in on-chain reliability and parts of the frontend closed loop. Week 4 will therefore not continue expanding the number of features, and will instead prioritize user validation, demo stability, and reliability improvements to one key path.

### What Week 3 Accomplished

1. Clarified the target users, core problem, and Mini Demo scope: turning community interaction data into an explainable fan profile.
2. Completed direct wallet connection via RainbowKit, one-time challenge, signature verification, unified session, and wallet security boundaries, removing the embedded wallet and private-key export logic.
3. Completed the single official community, Markdown creation, multi-image, comment replies, likes, favorites, check-ins, and task interactions.
4. Completed idempotent FAN transactions, and separated spendable balance from lifetime accumulated value, avoiding a user's already-earned level dropping after spending FAN.
5. Completed the LangGraph fan profile, task recommendations, Quest content review, and NFT metadata/image drafts, and established deterministic rule fallback for when the model is unavailable.
6. Completed the dynamic-fee Gateway, the non-transferable ERC-721 membership identity, and the ERC-1155 commemorative asset contract, and deployed them to Monad Testnet.
7. Completed membership card generation and refresh, fan NFT publishing, Pinata metadata, FAN purchase, ERC-1155 minting, and personal collection display.
8. Completed the Week 3 project introduction, team plan, brainstorming conclusions, demo guide, AI usage log, testing invitation, and improvement log.
9. Fixed misleading copy found during experience review — such as the homepage's "wallet created in the background" and "Agent modifies FAN" language — and added regression tests.

Currently recorded verification results include: frontend TypeScript checks and production build passing, 4 wallet-login regression tests passing, backend core-specific tests passing, and all 19 Hardhat tests across the three contracts passing.

### What Week 4 Is Preparing to Accomplish

Week 4's main theme is "experienceable, explainable, recoverable," prioritizing:

1. Actually inviting at least 3 testers from outside the team, keeping evidence of the sessions, and collecting genuine feedback on "is it easy to understand, is it trustworthy, does it help identify core fans."
2. Determining 1–3 priority issues based on the feedback, completing at least one visible product or flow improvement, and recording a before/after comparison.
3. Fixing the seed-image dependency issue in fresh environments, restoring the full backend test suite, and ensuring other team members can reproduce the demo after cloning the project.
4. Choosing one key on-chain operation for membership identity or NFT minting, and adding backend status tracking, failure retry, or manual replay capability, to reduce cases where the outcome is unclear after an HTTP timeout.
5. Completing one full claim-and-frontend-display closed loop for either the task-limited Badge or the concert commemorative card, to serve as the main Week 4 demo flow.
6. Preparing a 3–5 minute demo script, a complete screen recording, and a stable backup demo, clearly distinguishing between real flows, rule-based fallback, and features not yet completed.

### What Help Is Still Needed

- At least 3 testers from outside the team are needed to try the demo and provide genuine feedback.
- A user-research or product-operations collaborator is needed to help facilitate testing, record observations, and categorize feedback.
- UI/UX advice is needed to check whether the first wallet connection, task-completion feedback, fan-profile explanation, and waiting states are clear.
- A Web3/contract-security collaborator is needed to review contract roles, replay protection, failure compensation, minimal-privilege operations wallets, and the admin multisig plan.
- A stable Monad Testnet RPC, test MON, Pinata configuration, and a demo wallet with no real assets are needed.
- If a new member can be brought on, the top-priority roles are user research/operations and contract security, to reduce the risk of one person simultaneously owning development, verification, documentation, and external testing.

## Individual Submission

### What I Was Responsible for This Week

This week I mainly served as the project's founder, product and technical lead, while also covering some of the documentation, user research, and demo preparation work that the team currently lacks a member for. Specifically responsible for:

- Determining the target users, core problem, MVP scope, and features excluded for now.
- Designing and integrating the end-to-end architecture across the frontend, FastAPI, PostgreSQL, LangGraph, Pinata, and the Monad contracts.
- Completing or integrating wallet login, community, tasks, FAN, membership identity, AI profiling and review, and NFT publishing/purchase functionality.
- Writing and running frontend, backend, and contract tests, and verifying local startup, testnet deployment, and the main page demo results.
- Compiling the team plan, requirements and architecture documentation, demo guide, AI collaboration log, user-testing materials, and phase delivery evidence.

### Evidence of My Results or Contributions

- Project overview and current delivery: [`README.md`](../README.md), [`week3/README.md`](./week3/README.md).
- Product trade-offs and technical design: [`PRODUCT_REQUIREMENTS.md`](./PRODUCT_REQUIREMENTS.md), [`ARCHITECTURE.md`](./ARCHITECTURE.md), [`MVP_ROADMAP.md`](./MVP_ROADMAP.md).
- Week 3 team collaboration and demo materials: [`week3/Team Plan.md`](./week3/团队计划.md), [`week3/DEMO_GUIDE.md`](./week3/DEMO_GUIDE.md), [`week3/LANGGRAPH_IMPLEMENTATION.md`](./week3/LANGGRAPH_IMPLEMENTATION.md).
- AI and team decision log: [`week3/Team Decisions and AI Usage Log.md`](./week3/记录团队决定与%20AI%20使用情况.md).
- Testing preparation and improvement log: [`week3/Organizing a Product Test and Feedback Session.md`](./week3/组织一次产品体验与反馈.md), [`week3/Improving the Project Based on Feedback.md`](./week3/根据反馈改进项目.md).
- Monad Testnet deployment evidence: [`../shared/contracts/monadTestnet.deployment.json`](../shared/contracts/monadTestnet.deployment.json), containing the addresses, deployment transactions, and starting blocks for all three contracts.
- Test evidence: all 19 Hardhat tests across the three contracts passing; frontend production build and TypeScript checks passing; 4 homepage wallet-copy regression tests passing; backend core-specific tests passing.
- Git commit history shows Week 3 delivered phases including wallet authentication and the NFT marketplace, the community and Monad contracts, and the LangGraph demo documentation.

### What I Gained from Team Collaboration

- Learned to control scope with clear user problems and acceptance criteria upfront, rather than judging project progress purely by feature count.
- Gained a clearer understanding of AI's responsibility boundary within the product: the Agent can analyze, explain, recommend, and draft, but rewards, permissions, and on-chain assets must be controlled by verifiable rules and services.
- Realized that team documentation should not just record "what was done," but also why trade-offs were made, which features remain incomplete, and which results have test or on-chain evidence.
- Came to understand the complementary nature of user research, visual design, contract security, and engineering development. When one person covers all these roles at once, it's easy to prioritize finishing code and defer user testing — something Week 4 needs to actively correct.
- Learned to preserve human decision-making and verification when collaborating with AI, and to stay transparent about user feedback, model calls, or on-chain transactions that had not actually been completed, rather than substituting expected outcomes for real evidence.

### Whether I Want to Keep Collaborating, and Why

I want to keep collaborating and continue into the Week 4 Hackathon.

The reason is that Fanora has already moved from concept into a runnable and verifiable stage — the core technical path, the testnet contracts, and the demo pages are all in place. What's most valuable now is not switching direction, but validating, through real user feedback, reliability fixes, and a clearer demo, whether it can actually solve the problem of identifying and incentivizing a community's core fans.

I also hope Week 4 can bring in a collaborator focused on user research/operations, UI/UX, or contract security. If no new member joins for now, I'll keep pushing forward, but will strictly narrow the scope, prioritizing user testing, fixing key issues, and delivering one stable primary demo flow first.
