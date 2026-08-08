# Fanora Project Introduction & User Testing Prep

> Use case: Week 3 project presentation, recruiting first-round test users, organizing a 15–20 minute usability test
> Test version: Fanora MVP (Monad Testnet)
> Core test audience: fan users with a basic understanding of Web3, or who are willing to use a test wallet with guidance

## One-Sentence Project Introduction

Fanora is a Web3 fan community that turns fans' real interactions into FAN, growth tiers, and on-chain membership mementos.

## 100–200 Word Project Summary

Fanora wants fans' check-ins, creations, comments, and event participation to stop being fleeting, forgettable data points. After connecting a wallet, users can complete quests in the official community, earn in-app FAN, raise their membership tier, and turn long-term contribution into a verifiable on-chain membership identity and digital collectibles. Creators can also keep rewarding core fans through quests and limited-edition mementos. The current version runs on the Monad testnet, focused on validating the full experience from participation to earning identity and collectibles; test assets carry no real monetary value.

## Concept Explanations for Newcomers

- **Wallet**: think of it as your account inside a Web3 application. Fanora only requests a login signature — it never reads your private key or seed phrase.
- **Login signature**: proves "this wallet belongs to you." It costs no gas and never authorizes Fanora to move any assets.
- **Monad Testnet**: a blockchain test environment for development and trials; the test MON and test assets in it have no real monetary value.
- **FAN**: Fanora's internal fan-growth points, earned through check-ins, posting, and interaction; currently not a tradable cryptocurrency.
- **On-chain membership identity**: a non-transferable digital membership certificate recording formal membership status and tier.
- **Digital collectible**: a limited-edition memento published by the community or a fan, viewable on the personal collection page.

## Test Invitation Copy

### Title

Come try Fanora: turn every fan interaction into a collectible growth record

### Body

Hi! We're testing the first usable version of Fanora.

Fanora is a Web3 fan community: you can connect a test wallet, participate in check-ins or community quests, earn FAN growth points, and view your membership tier and digital collectibles.

We'd like to invite you to a roughly 15–20 minute trial. You don't need to buy any real assets, and you don't need to be familiar with blockchain; the test uses the Monad testnet, and all test assets carry no real monetary value. What we mainly want to learn: was it easy to understand the first time, where did you hesitate, and which kind of feedback made you feel most like "my participation was recorded."

During the test, please try to say out loud what you're thinking. There are no right answers — we're testing the product, not you.

- Test duration: about 15–20 minutes
- Test format: in-person observation or online screen share
- What to prepare: a browser and a compatible test wallet; the team will help set up a test account and test MON
- Privacy note: please never show or send your private key or seed phrase to anyone; testers will never ask you for them either

If you'd like to participate, please reply "I'll join + a convenient time." Thank you for helping us make Fanora easier to use.

## User Testing Task

### Scenario

You just learned about Fanora, want to join the community, and want to confirm through one real interaction how your participation gets recorded and rewarded.

### Task Instructions (read directly to the user)

> Starting from the Fanora homepage, without looking at any tutorial, connect a test wallet and complete login; then find the official community and complete a check-in or any currently completable fan quest; finally, find your FAN balance, membership tier, or quest reward record, and tell us what this interaction changed for you. You can stop once done.

### Facilitator Prep

- Start the working frontend, backend, and database environment, and check health status beforehand.
- Prepare a compatible wallet already configured for Monad Testnet, with a small amount of test MON loaded.
- Prefer providing a test account that's already a formal member, to avoid the on-chain membership wait interfering with this round's core flow.
- Keep one brand-new account, or one that hasn't checked in today, so the user can see an observable FAN change.
- Prepare screen recording or an observation log, and get the user's consent before starting.
- If the real pathway is temporarily unavailable, record where it failed rather than completing the step for the user; you can then switch to a prepared demo account to keep observing how well the information is understood.

### Facilitation Rules

- Unless the user is completely stuck, don't tell them where to click.
- When the user pauses, ask "What are you looking for right now?" or "What did you expect to happen here?"
- Record the user's first clicks, points of hesitation, misunderstood copy, wallet-popup reactions, and completion time.
- Never attribute a technical glitch to the user; if an error appears, record the page, action, time, and the last four characters of the wallet address.

### Completion Criteria

- The user can explain what the login signature is for, and knows it isn't a payment or an asset authorization.
- The user can independently find the official community and the check-in/quest entry point.
- The user successfully completes one interaction, or can clearly explain why the system didn't complete it.
- The user can find at least one kind of result feedback: a FAN change, a points ledger entry, quest-completion status, or membership growth progress.
- The user can explain Fanora's core value in their own words.

### Suggested Observation Metrics

| Metric | How to record |
| --- | --- |
| Task completion rate | Completed independently / completed with a hint / not completed |
| Completion time | Total time from opening the homepage to finding the reward result |
| Deviation from the key path | Misclicks, number of times going back, number of repeated clicks |
| Number of times help was requested | Number of times the user proactively asked, or the facilitator had to step in |
| Trust barriers | Where doubts arose about the signature, test MON, transactions, or privacy |
| Value comprehension | Whether the user can explain the relationship between interaction, FAN, tier, and on-chain identity |

## Feedback Questions

1. If you were describing Fanora to a friend, how would you explain it in one sentence?
2. In the process you just went through, which step confused you the most, or made you hesitate to continue? Why?
3. Are you clear on what this interaction earned you, and how FAN, tier, and on-chain membership identity relate to each other?
4. Which kind of reward would most make you want to keep participating: growth points, membership tier, a limited-edition collectible, community recognition, or something else?
5. If we could only improve one thing next week, what would you want us to fix first?

## Project Introduction Landing Page Draft

### Page Goal

Let a first-time visitor to Fanora understand three things within 30 seconds: this is a fan community; participation builds an ongoing growth record; and you can safely enter the test experience with your wallet.

### Page Structure and Copy

#### 1. Hero Section

**Eyebrow**
Your Fandom, Onchain.

**Main headline**
Let every act of love become a provable fan identity

**Subheadline**
Participate in the community, complete quests, and earn FAN on Fanora. Your long-term interactions accumulate into a membership tier, an on-chain identity, and a one-of-a-kind fan collectible.

**Primary button**
Connect wallet, start now

**Secondary button**
See how growth works first

**Safety note**
The login signature costs no gas and never authorizes an asset transfer. This is currently a Monad testnet experience; test assets carry no real monetary value.

**Visual suggestion**
A digital membership card that changes with tier, centered against a dark starry background; four glowing tracks — "check-in, creation, quests, collecting" — converge into the membership card around it, visually conveying "interaction accumulates into identity."

#### 2. Why Fanora

**Title**
Your support shouldn't just scatter across individual likes

**Body**
On traditional platforms, interactions are easily buried by the timeline, and it's hard to prove what a fan has invested over the long term. Fanora aggregates verified community participation into a continuous growth record, letting fans see their own journey, and helping creators better identify and reward their real supporters.

#### 3. Three Steps Explaining the Core Flow

| Step | Title | Description |
| --- | --- | --- |
| 01 | Connect your wallet | Sign in with your wallet to establish a Fanora identity that you control. |
| 02 | Participate in real interactions | Check in, create, comment, or complete community quests to earn FAN. |
| 03 | Unlock growth and collectibles | Raise your membership tier, generate an on-chain membership certificate, and collect limited-edition fan mementos. |

#### 4. Core Value Cards

**Participation gets a response**
Every interaction that follows the rules gets a clear result — no longer just a fleeting number.

**Growth is visible**
FAN, the lifetime total, and tier progress together show your long-term journey with the community.

**Identity is verifiable**
Membership identity and digital collectibles are recorded on-chain, held by your wallet, and verifiable via a block explorer.

**Creators can give back**
Creators can connect with truly active core fans through quests, membership benefits, and limited-edition mementos.

#### 5. Product Preview Section

**Title**
From one interaction, to a long-term identity

**What's shown**

- Official community: browse posts, check in, create, and join discussions.
- Quest hub: view rewards and requirements, complete verifiable fan quests.
- Growth panel: view available FAN, lifetime FAN, tier, and progress to the next tier.
- My Collection: manage your on-chain membership certificate and earned fan digital collectibles.

**Visual suggestion**
Use four consecutive product screenshots to form a horizontal story: community check-in → earn FAN → tier up → membership certificate/collectible appears. Each image should label just one key action, avoiding showing too much Web3 information at once.

#### 6. Trust and Safety Notice

**Title**
Your wallet stays yours, the record is verified on-chain

- Fanora never generates, requests, or stores a user's private key or seed phrase.
- The login signature only verifies wallet ownership — it isn't a payment or an asset authorization.
- For any testnet transaction, the wallet will show a separate confirmation prompt.
- The current experience uses Monad Testnet; test MON, FAN, and test NFTs carry no real investment value.

#### 7. Bottom Call-to-Action

**Title**
Ready to leave your first fan growth record?

**Body**
Connect a test wallet, complete one community interaction, and see how your love becomes a visible, accumulable, collectible identity.

**Button**
Enter the Fanora test version

**Supporting links**
See the experience guide · Learn about wallet safety · Submit test feedback

### Simple Wireframe

```text
┌──────────────────────────────────────────────────────────────┐
│ Fanora                                About  Safety Notice    │
├──────────────────────────────────────────────────────────────┤
│ Your Fandom, Onchain.                                        │
│ Let every act of love become a provable fan identity  [Dynamic membership card] │
│ Join the community → earn FAN → unlock tiers and collectibles │
│ [Connect wallet, start now]  [See how growth works first]     │
│ Login signature costs nothing · Monad testnet                 │
├──────────────────────────────────────────────────────────────┤
│ Your support shouldn't just scatter across individual likes   │
│ The problem with traditional interaction + how Fanora builds a long-term growth record │
├──────────────────────────────────────────────────────────────┤
│ 01 Connect wallet   02 Participate     03 Unlock growth & collectibles │
├──────────────────────────────────────────────────────────────┤
│ [Participation gets a response] [Growth is visible] [Identity is verifiable] [Creators can give back] │
├──────────────────────────────────────────────────────────────┤
│ Community check-in → earn FAN → tier up → membership certificate & digital collectibles │
│ [Screenshot]   [Screenshot]   [Screenshot]   [Screenshot]     │
├──────────────────────────────────────────────────────────────┤
│ Your wallet stays yours, the record is verified on-chain      │
│ Safety and testnet notes                                       │
├──────────────────────────────────────────────────────────────┤
│ Ready to leave your first fan growth record?  [Enter the Fanora test version] │
└──────────────────────────────────────────────────────────────┘
```

## Test Record Template

| Item | Record |
| --- | --- |
| Tester number / date |  |
| Web3 experience level | None / a little / experienced |
| Wallet used |  |
| Completed independently? |  |
| Completion time |  |
| First stuck point |  |
| Number of help requests |  |
| Biggest safety concern |  |
| Tester's one-sentence understanding of the project |  |
| Highest-priority improvement requested |  |
| Observer notes |  |

