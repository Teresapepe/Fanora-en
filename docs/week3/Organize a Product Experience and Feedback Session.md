# Organize a Product Experience & Feedback Session

> Project: Fanora Protocol
> Log date: 2026-07-23
> Current status: the project intro, demo flow, and test-invitation materials are complete; still need to actually send them to at least 3 classmates outside the team and gather real feedback.

## How We'll Share It:

- The project founder will post the Fanora project intro, GitHub repo, and demo screenshots/recording in the class WeChat group, publicly inviting classmates outside the team to try it.
- We'll also privately message at least 3 classmates, prioritizing one who's familiar with Web3, one who isn't, and one with community-operations experience.
- The trial can be done via online screen share or an in-person demo, roughly 15–20 minutes per person. It uses Monad Testnet or simulated data, and doesn't require the user to provide a private key, seed phrase, or purchase real assets.
- If the wallet, Pinata, or on-chain environment is unstable, we'll switch to a prepared demo account, recording, and the fan-profile Mini Demo, so participants can still understand the core flow.

### Invitation Copy

> Hi! We're testing the first usable version of Fanora. Fanora is a Web3 fan community where a user's check-ins, creations, quests, and community interactions form FAN growth points, a membership tier, and verifiable digital collectibles. We'd like to invite you to a 15–20 minute demo, to help us see whether the features are easy to understand, where you hesitate the most, and which kind of reward makes you feel most like your participation was recorded. The test uses the Monad testnet or simulated data — no real assets are involved, and we'll never ask for a private key or seed phrase. If you'd like to join, please reply "I'll join the test + a convenient time." Thanks!

## What We Shared:

- Fanora's core problem: fan contributions are scattered across check-ins, content interaction, events, and on-chain activity, making it hard for community operators to quickly and fairly identify core fans.
- Fanora's solution: turning fan interaction records into FAN, lifetime growth tiers, an AI fan profile, an on-chain membership identity, and digital collectibles.
- The main flow of the project demo: connect wallet and sign in → join the official community → check in or complete a quest → earn FAN and tier growth → view the fan profile, membership identity, or digital collectibles.
- The Mini Demo's core flow: select or input a set of simulated community data, and have the system generate an overall score, sub-scores, fan type, contribution tags, reasoning, and a draft Badge suggestion.
- The project's security boundaries: Fanora never reads or stores a user's private key; the login signature never transfers assets; the AI never directly modifies points, permissions, or contract state.
- The currently completed website, demo guide, Monad Testnet contract addresses, GitHub repo, and some features that are still in progress along with known issues.

## Main Feedback Received:

As of when this document was created, the repository has no verifiable record of actual outreach, a list of testers, or user feedback, so we won't pass off anticipated questions as real feedback. Once outreach is actually done, fill in the table below with at least 3 records:

| Tester | Background | Grasped the core value? | Most confusing step | Most valuable feedback | Suggested top priority to fix |
| --- | --- | --- | --- | --- | --- |
| Tester A | To be filled in | To be filled in | To be filled in | To be filled in | To be filled in |
| Tester B | To be filled in | To be filled in | To be filled in | To be filled in | To be filled in |
| Tester C | To be filled in | To be filled in | To be filled in | To be filled in | To be filled in |

After completing the Demo, every tester is asked the same fixed questions:

1. Could you quickly understand this fan profile? What was unclear?
2. Do you trust the type and score the system gave? Why or why not?
3. If you were managing a community, would this profile help you identify core fans?
4. Which step during the trial made you hesitate or feel unsure about continuing?
5. If we could only fix one thing next week, what would you want us to fix first?

## What the Team Plans to Improve:

The following are improvement directions identified during pre-demo review, not feedback that's actually been received. After real testing, these will be reordered based on recurring input from at least 3 testers:

1. Simplify the first-time experience path, so a new user can complete "input data → generate profile → understand the result" within 3 minutes, without being blocked by a wallet or on-chain configuration.
2. Add a clearer "basis for the score" and "why this fan type" explanation to the fan profile, improving explainability and trust.
3. Already cleaned up the homepage's old "create a wallet via email or social account" copy, standardizing on RainbowKit connecting the user's own wallet directly, and adding a note that "the login signature costs no gas and never authorizes an asset transfer."
4. Strengthen feedback after quest completion, putting FAN changes, tier progress, review conclusions, and memento status somewhere more discoverable.
5. Prioritize fixing the seed-image dependency and full backend tests in fresh environments, to reduce failures during the trial caused by missing local assets.
6. Complete on-chain background retries and reconciliation, task-Badge claiming, and NFT failure compensation, and provide clear user messaging for pending, failed, and unconfigured states.

## Experience-Session Completion Criteria

- Actually send invitations to at least 3 classmates outside the team, and keep evidence in the form of a group message, private chat, online meeting, or trial record.
- At least 3 testers complete the core demo or watch the full recording.
- Collect at least 3 pieces of real feedback, without recording private keys, seed phrases, passwords, or other sensitive information.
- Categorize recurring opinions, and confirm 1–3 priority improvements for the next stage.
