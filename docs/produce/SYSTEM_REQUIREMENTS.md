# Fanora System Functional Requirements

## 1. Document Goal

This document defines the system requirements, acceptance criteria, and scope boundaries for the Fanora Hackathon MVP. Priority follows:

- **P0**: required for the demo loop.
- **P1**: an important capability for a complete product experience.
- **P2**: an enhancement, but does not block the MVP.

## 2. Participants

| Participant | Goal |
| --- | --- |
| Visitor | Understand the product, browse the community and NFTs, and enter wallet login |
| Fan user | Establish a membership identity, contribute content, earn FAN, create and collect NFTs |
| Community operator | Publish tasks, configure rewards, maintain community content |
| Platform admin | Manage permissions, funds, the contract Operator, and exception auditing |
| AI Agent | Understand the story, maintain creative state, recommend templates, and call controlled tools |
| Blockchain / external services | Provide Monad, COS, Pinata, and model capabilities |

## 3. MVP User Journey

```mermaid
journey
    title Fanora MVP User Journey
    section Identity
      Connect wallet: 5: Fan
      Sign in: 5: Fan
      Activate official membership: 4: Fan
    section Contribution
      Join the community: 5: Fan
      Check in or complete a task: 5: Fan
      Earn FAN and level growth: 5: Fan
    section Creation
      Tell the story and choose a template: 5: Fan, Agent
      Generate a preview and five-dimension analysis: 5: Agent
      Confirm the issuance parameters: 4: Fan
    section Collecting
      Forge issuance determination: 5: System
      IPFS and Monad mint: 5: System
      Gallery display or purchase: 5: Fan
```

## 4. Functional Requirements

### 4.1 Identity Authentication

| ID | Priority | Requirement | Acceptance Criteria |
| --- | --- | --- | --- |
| AUTH-001 | P0 | The system should support EVM wallet connection | The user can connect a wallet and see the current address and network |
| AUTH-002 | P0 | The backend should issue a one-time challenge | The challenge has an expiry and cannot be reused |
| AUTH-003 | P0 | The system should verify the wallet signature and create a server-side session | An invalid, expired, or address-mismatched signature is rejected |
| AUTH-004 | P1 | Users should be able to log out | The current session is invalidated, and protected endpoints become inaccessible |
| AUTH-005 | P0 | The frontend should guide the user to connect to Monad Testnet `10143` | On a network mismatch, a switch entry point is shown and no on-chain operation proceeds |

### 4.2 Official Membership and On-Chain Identity

| ID | Priority | Requirement | Acceptance Criteria |
| --- | --- | --- | --- |
| MEM-001 | P0 | The system should query the current official membership status | Returns activation, payment, wallet, and on-chain identity status |
| MEM-002 | P0 | Free activation is supported when the local `MEMBERSHIP_FEE_WEI=0` | The backend Operator completes on-chain activation and records the payment |
| MEM-003 | P0 | A non-zero fee should be activated via on-chain transaction verification | The transaction chain, contract, payer, amount, and duplicate payment are all validated |
| MEM-004 | P0 | Official membership identity should correspond to a non-transferable ERC-721 SBT | The user can sync the tokenId and metadata URI |
| MEM-005 | P1 | A level change should refresh the membership card | The card's metadata matches the latest level, and can be retried on failure |
| MEM-006 | P1 | An unactivated user entering a restricted Collection flow should be guided to `/membership/join` | The user never enters a restricted action they cannot complete |

### 4.3 Community Content

| ID | Priority | Requirement | Acceptance Criteria |
| --- | --- | --- | --- |
| COMM-001 | P0 | Users can browse and join the official community | The join status persists, and repeated calls are idempotent |
| COMM-002 | P0 | Official members can publish a post with images | The image is uploaded to COS, with the database storing only the URL |
| COMM-003 | P0 | Users can reply and create second-level replies | The reply relationship, count, and author info are correct |
| COMM-004 | P1 | Posts and replies support likes, and posts support favorites | The same user's status can be toggled, with consistent counts |
| COMM-005 | P1 | Community images should support migrating historical Base64 data | After migration the URL displays correctly, with failures traceable |

### 4.4 Tasks, Check-Ins, and FAN

| ID | Priority | Requirement | Acceptance Criteria |
| --- | --- | --- | --- |
| TASK-001 | P0 | Operators can create and publish a task with reward rules | Time, participant count, reward, and verification rules are all configurable |
| TASK-002 | P0 | Users can claim and submit a task | A duplicate claim never creates a second participation record |
| TASK-003 | P0 | The system should validate task content and record an audit entry | The rule/LLM result, reason, and fallback status are queryable |
| TASK-004 | P0 | FAN should be issued idempotently after task completion | Only one valid reward transaction is produced per source |
| TASK-005 | P0 | Users can check in once per day | The streak count and FAN reward are correct, with a duplicate check-in rejected |
| FAN-001 | P0 | The system should maintain both a spendable FAN balance and a lifetime accumulation | Spending reduces the balance but never reduces the lifetime earned amount |
| FAN-002 | P1 | The system should provide a FAN transaction history and leaderboard | The transaction history explains the source, and the leaderboard uses the lifetime accumulation |
| FAN-003 | P1 | Forge, publishing, or purchase should be rejected when the balance is insufficient | Never produces a negative balance or a partially completed state |

### 4.5 AI NFT Studio

| ID | Priority | Requirement | Acceptance Criteria |
| --- | --- | --- | --- |
| AGENT-001 | P0 | The Agent should save multi-turn History and State | The same `conversation_id` can continue the previous turn's work |
| AGENT-002 | P0 | Every turn should refine the name, description, image prompt, and public attributes | The output matches the structured schema, with a short name and a description faithful to the user's story |
| AGENT-003 | P0 | Templates should come from the database — a local default template is never used as the source of truth | The user can only load templates they have access to |
| AGENT-004 | P0 | Users can build a visual template from an uploaded image, post, or NFT | The template saves the prompt and at least one display/reference image |
| AGENT-005 | P0 | The Agent should support template recommendation and save-as tools | Tool events are visible in the response, with permissions validated server-side |
| AGENT-006 | P0 | An explicit "generate image" instruction should trigger image generation | An attempt to generate the preview is made based on the existing State, even if the story is incomplete |
| AGENT-007 | P0 | The second turn should automatically attempt to generate a preview if there is no first image yet | The user does not need to repeatedly click a separate generate-image button |
| AGENT-008 | P1 | Without an explicit instruction, images are generated only when the visual state has meaningfully changed | The image model is not called again when only the template was saved or the semantics haven't changed |
| AGENT-009 | P0 | Image generation should follow the template prompt, the selected style, and the reference images | The request carries an accessible multimodal image, with the template taking priority over a generic prompt |
| AGENT-010 | P1 | An image model failure should return an understandable fallback result | The conversation State is preserved, retrying is possible, and the draft is never lost |

### 4.6 Memory Forge

| ID | Priority | Requirement | Acceptance Criteria |
| --- | --- | --- | --- |
| FORGE-001 | P0 | A five-dimension analysis should run after image generation | Returns five 0-100 scores, the RareScore, and improvement suggestions |
| FORGE-002 | P0 | The system should automatically suggest the issuance quantity, price, and Forge mode | The suggested values are pre-filled into the publish form, and the user can adjust them |
| FORGE-003 | P0 | The success rate should be computed from the score, supply fit, price fit, level, and mode | The probability is clamped between the configured minimum and maximum |
| FORGE-004 | P0 | Forge can only return issuance success or issuance failure | The current business logic must never display a "Perfect" result |
| FORGE-005 | P0 | Starting Forge should atomically settle FAN or Credit | An idempotent request never charges twice |
| FORGE-006 | P0 | An issuance failure should preserve the creation and add 1 Fragment | IPFS and the contract are never called, and the image or story is never deleted |
| FORGE-007 | P1 | Fragments should support redeeming 5 for Stable and 10 for Focused | The balance and Credit transaction history are consistent and cannot be redeemed twice |
| FORGE-008 | P1 | A Forge determination should be auditable | The rule version, probability, roll, seed hash/reveal, and result are all saved |
| FORGE-009 | P1 | The system should limit a given user's in-progress sessions and daily count | 5 per day by default, adjustable via an environment variable |

### 4.7 NFT Publishing, Gallery, and Collecting

| ID | Priority | Requirement | Acceptance Criteria |
| --- | --- | --- | --- |
| NFT-001 | P0 | A publish must reference the current user's successful Forge Session | Not-the-owner, non-SUCCESS, already-published, or a mismatched image version are all rejected |
| NFT-002 | P0 | Publishing should pin the final image and metadata to Pinata IPFS | The database stores the CID/URI, and the on-chain metadata is accessible |
| NFT-003 | P0 | Publishing should create the ERC-1155 type and mint the creator's first copy | The supply cap, price, tokenId, and transaction record are all consistent |
| NFT-004 | P0 | The Gallery should display published works | Returns the author, price, supply, interactions, and membership-level information |
| NFT-005 | P1 | Users can like and favorite a work | The same user's interaction can be toggled, with the aggregate count correct |
| NFT-006 | P0 | Users can purchase an available work using FAN | Mints to the buyer when the balance and remaining supply are sufficient |
| NFT-007 | P0 | FAN should be restored when an on-chain purchase fails | No incomplete ownership record is left behind |
| NFT-008 | P1 | Collection should aggregate identity, Badges, NFTs, and creations | The user can view their own on-chain and business assets |

### 4.8 Media and External Services

| ID | Priority | Requirement | Acceptance Criteria |
| --- | --- | --- | --- |
| MEDIA-001 | P0 | Persisted business images should be uploaded to COS | Posts, replies, tasks, templates, reference images, and previews store only the URL |
| MEDIA-002 | P0 | COS should use the server-side `COS_SECRET_ID` | The token is never returned to the browser or written to logs in plaintext |
| MEDIA-003 | P0 | The final NFT uses IPFS — COS is never used as the on-chain permanent URI | The image in the metadata points to an IPFS URI |
| MEDIA-004 | P1 | A failed remote image load should provide an error message and a retry path | The database transaction and Agent State are not lost due to a single upload failure |

## 5. Non-Functional Requirements

| ID | Category | Requirement |
| --- | --- | --- |
| NFR-001 | Security | The private key, COS token, Pinata JWT, and LLM key exist only in server-side environment variables |
| NFR-002 | Security | Admin APIs, internal Agent APIs, and on-chain Operator actions must be authenticated |
| NFR-003 | Consistency | FAN, Fragment, task rewards, and publishing use transactions and idempotency keys |
| NFR-004 | Availability | When Redis, Langfuse, or the LLM is unavailable, core deterministic business should degrade gracefully rather than bypass permission checks |
| NFR-005 | Observability | Requests should include a Request ID; key external calls log status and duration, never a key or the Base64 body |
| NFR-006 | Performance | An ordinary database API should not wait on an unnecessary on-chain query; long-running model and RPC calls should clearly display a processing state |
| NFR-007 | Maintainability | Prompts, Agent State, Nodes, Tools, domain services, and adapters are maintained in distinct layers |
| NFR-008 | Compatibility | The web app supports modern desktop and mobile browsers, and the wallet chain ID must match Monad Testnet |
| NFR-009 | Data | Database migrations are managed via Alembic; production data must never depend on local in-memory state |
| NFR-010 | Auditing | On-chain transactions, FAN transactions, Forge attempts, and task-status changes are all traceable |

## 6. MVP Scope and Non-Goals

```mermaid
flowchart TB
    subgraph InScope["This MVP"]
        A["Single official fan community"]
        B["Monad official membership and collectibles"]
        C["FAN in-app contribution points"]
        D["AI Agent co-creation and visual templates"]
        E["Memory Forge and Fragments"]
        F["Gallery, collecting, and FAN purchase"]
    end
    subgraph OutScope["Not yet implemented"]
        G["Secondary trading market"]
        H["Cross-chain assets"]
        I["DAO governance"]
        J["Fiat payment"]
        K["Legal-sense copyright clearance"]
        L["Full multi-community operations backend"]
    end
```

## 7. MVP Completion Determination

The following conditions together constitute a complete demo loop:

1. A user can log in on Monad Testnet and become an official member.
2. A user can earn FAN through check-ins or tasks, with the balance and lifetime growth changing correctly.
3. A user can co-create with the Agent across multiple turns, selecting a database template and reference images to generate a preview.
4. The system can display the five-dimension score and automatically fill in the suggested issuance quantity and price.
5. After the user confirms, Forge returns issuance success or failure, with settlement and Fragments handled correctly.
6. A successful work can be pinned to IPFS, minted as a Monad ERC-1155, and appear in the Gallery/Collection.
7. Core asset operations have authentication, idempotency, logging, and a failure-recovery path.
