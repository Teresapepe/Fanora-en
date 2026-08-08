# Team Plan

## This Week's Shared Goal

Complete and demo a Fanora Mini Demo this week:

> The user selects or inputs a set of simulated community interaction data; the system generates an overall score, sub-scores, a fan type, contribution tags, and reasoning, and displays the result as an explainable fan-profile card.

This week's acceptance criteria:

- A tester can walk through "input data — generate profile — understand the result" within 3 minutes;
- The demo doesn't require connecting a real wallet, and doesn't perform Badge minting or asset trading;
- At least 3 testers are invited to try it;
- A user-feedback log and next-step decisions are produced;
- A 3–5 minute project introduction and demo presentation is prepared.

## Members and Temporary Roles

| Member | This week's role | Collaboration responsibilities |
| --- | --- | --- |
| Founder | Project lead / product / tech lead | Control scope, deliver the core demo, integrate materials, handle technical issues and final decisions |
| User-research member (to be recruited) | User research and notes | Review user questions, organize testing, record feedback; the founder covers this role until recruited |
| Design or ops member (to be recruited) | Page experience and test invitations | Improve the profile card, contact testers; the founder covers this role until recruited |

> Only the founder is confirmed so far. To keep the plan moving, the essential tasks of the vacant roles are covered by the founder for now; once new members join, they should prioritize taking over user research, note-taking, and test invitations.

## This Week's Task Schedule

| Task | Owner | Concrete deliverable | Deadline | Who to loop in if blocked |
| --- | --- | --- | --- | --- |
| Clarify the target user and core problem | Founder | A one-page doc explaining the target user, the specific problem, existing solutions, how the Mini Demo helps, and what's out of scope this week | July 23, 18:00 | If scope is contested, the project lead decides |
| Research users and similar products | User-research member (founder until recruited) | Document at least 2 similar community-points, identity, or contribution-recognition products; summarize their target users, main features, and shortcomings | July 24, 12:00 | Product judgment calls go to the founder; invite an ops collaborator for community perspective if needed |
| Prepare simulated fan data | Founder | Prepare 5 sets of test data with no real personal information, covering at least a new member, a generally active member, a loyal fan, a referrer, and a high-value contributor | July 24, 18:00 | If a score result seems unreasonable, adjust the scenario together with the user-research member |
| Prepare the project introduction and test invitation | Design or ops member (founder until recruited) | Complete a 100–150 word project summary, a test invitation script, and 3 fixed feedback questions | July 24, 21:00 | Unclear copy goes to the user-research member; scope issues go to the founder |
| Build the Mini Demo's core page | Founder / tech lead | Complete a single-page flow: select or fill in simulated data, submit for analysis, display the score, type, tags, reasoning, and draft Badge suggestion | July 25, 18:00 | API issues go to the tech lead; display issues are handled with the design member |
| Check the Demo's explainability | User-research member (founder until recruited) | Use the 5 sets of simulated data to check the result one by one, recording whether every score and tag can be traced back to the input data | July 25, 21:00 | Rule issues go to the tech lead; user-comprehension issues go to the design or ops member |
| Complete a pre-demo check | Founder | Confirm the core flow works, that loading/failure states are understandable, and prepare a static mock result for when the API is unavailable | July 26, 10:00 | Technical failures go to the tech lead; switch to the mock demo plan if necessary |
| Invite users to test | The whole team; the ops member handles outreach, the founder backstops | Invite at least 3 testers, each completing one Mini Demo run | July 26, 14:00 | If testers can't be found, the whole team pitches in, recruiting from classmates, community operators, and creator friends |
| Compile user-test records | The user-research member records, the whole team participates | Produce at least 3 test records answering "was it easy to understand, was it credible, did it help identify core fans," and extract key opinions | July 26, 17:00 | If feedback conflicts, the whole team discusses, and the founder records the final call |
| Prepare the Demo presentation | The whole team; the founder integrates | Prepare a runnable demo, 3–5 minute intro materials, demo steps, and a backup demo plan | July 26, 19:30 | Content checked by product members, pages checked by tech members, delivery rehearsed by the whole team |
| Weekly sync and result confirmation | The whole team; that session's note-taker writes the minutes | Hold the Sunday 20:00 sync, recording what's done, why anything isn't, user feedback, and what to keep or drop next week | July 26, 20:30 | If consensus can't be reached, the task owner proposes an option and the project lead makes the final call |

## Daily Milestones

### July 23: Confirm Scope

- Clarify who we're helping and with what problem;
- Confirm the Mini Demo shows only an explainable fan profile;
- Move real platform integration, wallet connection, and on-chain minting out of this week's scope.

### July 24: Prepare Content

- Complete documentation on two similar products;
- Prepare five sets of simulated fan data;
- Complete the project summary, test invitation, and fixed feedback questions.

### July 25: Reach a Demoable Version

- Wire up input, analysis, and profile-card display;
- Check results with the five data sets;
- Prepare mocks for anything that can't be reliably completed.

### July 26: Test and Present

- Invite at least three testers to try it;
- Compile user-test records;
- Complete the demo and intro materials;
- Decide on next steps at the weekly sync.

## Fixed User-Test Questions

Every tester answers these after completing the Demo:

1. Could you quickly understand this fan profile? What was unclear?
2. Do you trust the type and score the system gave? Why or why not?
3. If you were managing a community, would this profile help you identify core fans?

## Collaboration and Issue-Handling Approach

- **Technical or API issues:** go straight to the tech lead, and record the issue, its impact, and any temporary workaround on the task board.
- **User issues or feedback records:** go to the user-research member; the founder covers this when the role is vacant.
- **Page copy and test-invitation issues:** go to the design or ops member; the founder covers this when the role is vacant.
- **Scope and priority conflicts:** first judge whether it affects this week's minimal closed loop; if not, move it to the backlog; if it must be decided this week, the project lead makes the call.
- **Anticipated delays:** the owner should flag this before the deadline, explaining the reason, the help needed, and a simplified deliverable that's still possible.

## Explicitly Out of Scope This Week

- Not integrating real community data from Discord, Telegram, X, etc.;
- Not requiring testers to connect a real wallet;
- Not performing testnet or mainnet Badge minting;
- Not building a full community backend, paid membership, or an NFT marketplace;
- Not automatically modifying points, granting rewards, or executing contract transactions;
- Never putting private keys, seed phrases, API keys, or other sensitive information into group chats, documents, or the code repository.

## How We'll Judge the Plan Complete

If the Mini Demo can reliably complete one input-and-profile-display run and gather at least 3 pieces of user feedback, this week's plan is considered complete. Other ideas and enhancements all go into the backlog and don't affect this week's delivery.
