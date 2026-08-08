# Problem Definition & Mini Demo

## Who is the target user?

The target users are early-stage **Web3 creators, project community leads, and community operators**.

They typically manage anywhere from a few dozen to a few hundred community members, and want to identify the fans who are genuinely and consistently participating and contributing, but don't yet have enough manpower or mature tooling to build a complete membership and incentive system.

## What specific problem do users run into?

Fan contributions are scattered across different scenarios: check-ins, content interaction, event participation, community co-creation, and on-chain activity. It's hard for a community operator to quickly answer:

- Which members are truly active, consistently contributing core fans?
- Why should a given member earn a particular tier or identity?
- How can a member's contribution be shown to them in a simple, explainable way?

Right now, this judgment usually relies on the operator's personal impressions, which easily misses contributions and struggles to form a consistent, fair standard.

## How do users solve this today?

- Manually tracking member behavior in Excel, Notion, or an online spreadsheet.
- Observing activity levels through Discord, Telegram, or WeChat group chat history.
- Using a platform's built-in points, level, or role bots.
- Having operators periodically hand-pick core members and hand out rewards.

These methods can work for a while, but the data is scattered, maintenance cost is high, and the results usually lack a clear basis for the judgment.

## What help are we planning to provide?

Fanora organizes a member's key interaction data into a concise, explainable fan profile, helping community operators quickly understand a member's level of participation, main contributions, and suggested identity.

This week we're validating just one core hypothesis:

> When a system turns scattered interaction data into a clear fan profile, can community operators identify core fans faster and with more confidence?

## What single core feature does the Mini Demo show?

The Mini Demo shows only **generating a fan profile from a set of simulated community interaction data**.

Demo flow:

1. Input or select data for one simulated member, including completed-task count, active days, referral count, and on-chain interaction count.
2. The system generates that member's fan tier, a summary of their main contribution, and a short explanation of the reasoning.
3. The page displays the result as a Builder/Fan Profile Card.

This week's demo completion criterion: the user can walk through the entire flow in 3 minutes and understand why the system produced that profile.

## What are we explicitly not doing this week?

- Not building a full community-management backend.
- Not integrating real platform data from Discord, Telegram, X, etc.
- Not implementing mainnet deployment or real asset trading.
- Not building paid membership, an NFT marketplace, or complex tokenomics.
- Not requiring users to connect a real wallet or provide sensitive information.
- Not implementing automatic reward distribution, automatic points changes, or automatic contract execution.
- Not aiming for a complete AI Agent workflow — only using rules or simple analysis capable of demonstrating the core value.
- Not handling large-scale users, complex permissions, or production operations concerns.

This week's focus isn't adding features — it's using the Mini Demo and a small amount of user feedback to confirm whether "an explainable fan profile" actually solves a real problem for community operators.
