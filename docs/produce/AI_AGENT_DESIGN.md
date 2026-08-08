# Fanora AI Agent Design

## 1. Design Positioning

Fanora's Agent is not a chatbot that freely executes asset operations — it is a "creative understanding layer." It is responsible for:

- Understanding a fan's story, personality, song atmosphere, imagined scenes, and emotional symbolism.
- Maintaining the History and State of the same work across a multi-turn conversation.
- Refining the NFT name, work description, image-generation prompt, and public attributes.
- Recommending or saving database visual templates.
- Deciding when to call the image-generation tool, and creating with multimodal reference images.

The following operations must be performed by deterministic services: authentication, FAN increase/decrease, Forge probability, random determination, database transactions, IPFS pinning, and Monad transactions.

```mermaid
flowchart LR
    Intent["User Intent & Story"] --> Agent["LLM + LangGraph"]
    Agent --> Draft["Name / Description / Prompt / Attributes"]
    Agent --> Tools["Controlled Tools"]
    Draft --> Rules["Deterministic Domain Services"]
    Tools --> Rules
    Rules --> Assets["FAN / DB / IPFS / Monad"]
```

## 2. Agent Inventory

| Agent | Primary Responsibility | Can it directly modify assets? |
| --- | --- | --- |
| NFT Studio Agent | Multi-turn interview, template orchestration, work draft, image invocation | No |
| NFT Creation Agent | Generates a structured name, description, prompt, attributes, and image request | No |
| Uploaded Image Analysis Agent | Multimodal analysis of an uploaded image, extracting template/style cues | No |
| Fan Profile Agent | Aggregates contributions, computes a profile, and provides explanations and task suggestions | No |
| Content Review Agent | Task-content safety, relevance, and quality determination | No |
| Memory Forge Analysis | Five-dimension structured scoring; falls back to rules on failure | No; settlement is handled by the Forge Service |

## 3. NFT Studio LangGraph

The actual workflow lives in `backend/app/agents/nft_studio.py`:

```mermaid
flowchart TD
    Start(["START"]) --> Load["load_visual_template"]
    Load --> PlanTemplate["plan_template_tools"]
    PlanTemplate -->|"needs recommendation or save"| TemplateTools["template_tools"]
    PlanTemplate -->|"no template tool needed"| Interview["interview_story"]
    TemplateTools --> ApplyTemplate["apply_template_tool_results"]
    ApplyTemplate --> Interview
    Interview --> Compose["compose_nft_brief"]
    Compose --> PlanImage["plan_image_tool"]
    PlanImage -->|"generation needed"| ImageTools["image_tools"]
    PlanImage -->|"not generating yet"| Offer["finalize_image_offer"]
    ImageTools --> ApplyImage["apply_image_tool_result"]
    ApplyImage --> End(["END"])
    Offer --> End
```

### Node Responsibilities

| Node | Input | Output |
| --- | --- | --- |
| `load_visual_template` | User, template ID, reference image | The database template the user has access to, and candidate templates |
| `plan_template_tools` | Latest message, current template | A tool call, or continue the interview |
| `template_tools` | Tool arguments, runtime state | Template selection / save result |
| `apply_template_tool_results` | ToolMessage | Updated template, reference image, saved templates, and trace |
| `interview_story` | History, story, style | Assistant reply, story summary, missing fields, and maturity |
| `compose_nft_brief` | Current story and visual context | Name, description, English prompt, public attributes |
| `plan_image_tool` | Draft, visual signature, user intent | Whether to call `generate_nft_image` |
| `apply_image_tool_result` | Image tool result | COS URL, last-generated signature, and fallback info |
| `finalize_image_offer` | No-image-generation state | Returns a prompt to keep creating or that image generation is available |

## 4. State Design

`NftStudioState` is the shared state for the entire multi-turn workflow — it is not the same as a database business entity.

```text
NftStudioState
├── Conversation
│   ├── messages
│   ├── user_id
│   └── turn_count
├── Visual Context
│   ├── template_id / template / available_templates
│   ├── visual_style
│   ├── reference_image_urls
│   └── visual_signature
├── Story State
│   ├── story_summary
│   ├── missing_fields
│   └── ready_for_generation
├── Artifact Draft
│   ├── name
│   ├── description
│   ├── image_prompt
│   └── suggested_attributes
├── Generation Memory
│   ├── last_image_url
│   ├── last_generated_signature
│   ├── last_generated_template_id
│   ├── last_generated_style
│   └── last_generated_reference_urls
└── Tool State
    ├── explicit_image_request
    ├── should_generate_image
    ├── image_generated
    ├── saved_template
    └── tool_events
```

### Why State Is Needed

- A single LLM request has no long-term memory; State lets each turn inherit the core direction the user has already approved.
- `last_generated_*` and `visual_signature` are used to determine whether the visuals have genuinely changed, controlling image-model cost.
- State only stores creative context; FAN, Forge, and NFT publish status remain governed by PostgreSQL domain tables.
- The checkpointer prefers PostgreSQL; when unavailable, it falls back locally to `InMemorySaver`.

## 5. Tool Design

Tools live in `backend/app/agents/nft_visual_tools.py`.

### 5.1 `select_visual_template`

Purpose: when the user expresses intent like "recommend me a template" or "pick a suitable template," lets the LLM recommend from the templates it currently has access to.

Security boundary:

- The tool only accepts a `template_id` from the candidate list.
- The server re-checks permissions by `user_id`.
- If the template doesn't exist or isn't accessible, the current template is kept and a fallback result is returned.

### 5.2 `save_visual_template`

Purpose: when the user expresses intent like "save this as a template" or "save the current version as a template," saves the current work's direction as a private template.

Content saved:

- Template name, category, and description.
- The current `image_prompt`.
- The last generated image, the user's reference images, and the original template's reference images, deduplicated to at most 6.
- Color palette, elements, and prohibited items.

The tool does not create an empty template if there is no successfully generated version, prompt, or reference image.

### 5.3 `generate_nft_image`

Purpose: generates a new NFT preview when the user explicitly requests it or the workflow determines it's appropriate.

The input is assembled by State — the LLM is not allowed to freely submit an arbitrary user or asset ID:

- The database template's prompt.
- The user-selected visual style's prompt.
- The current refined work prompt.
- The story summary, name preference, and reference-image notes.
- Reference image URLs, up to 6.
- The previous version's image, usable as an iteration image.

The generated result is uploaded to COS first; the database and State store the URL, not Base64.

## 6. Tool Trigger Rules

```mermaid
flowchart TD
    Message["Latest user message"] --> TemplateIntent{"Template intent?"}
    TemplateIntent -->|"recommend / select"| Select["select_visual_template"]
    TemplateIntent -->|"save / save as"| Save["save_visual_template"]
    TemplateIntent -->|"none"| Compose["Continue refining the work"]
    Select --> Compose
    Save --> Compose
    Compose --> Explicit{"Explicitly requested image generation?"}
    Explicit -->|"yes"| Generate["generate_nft_image"]
    Explicit -->|"no"| FirstPreview{"No preview yet and 2nd turn reached?"}
    FirstPreview -->|"yes"| Generate
    FirstPreview -->|"no"| Changed{"Visual state changed meaningfully and is mature?"}
    Changed -->|"yes"| Generate
    Changed -->|"no"| NoGenerate["Keep the current image, continue the conversation"]
```

### Explicit Image-Generation Instructions

When a direct command such as "generate the image," "generate it now," or "show me a preview first" is present, an attempt should be made to generate based on the current State even if the story is still incomplete. When a negative expression such as "don't generate" or "hold off on generating" is present, no generation happens.

### Automatic First Image

If there is no preview yet, the second turn of conversation will automatically attempt to generate one, reducing the cost of the user having to repeatedly ask.

### Visual Change Detection

Without an explicit instruction, the image model is only called when one of the following has meaningfully changed and the generation conditions are met:

- The database template has changed.
- The user-selected visual style has changed.
- The reference-image set has changed.
- The current image prompt or the core creative direction has changed.

An action like "save the current version as a template" that doesn't change the visuals should not trigger a duplicate image generation.

## 7. Prompt Architecture and Priority

Prompt constants are centralized in `backend/app/agents/nft_visual_templates.py`; the template data itself comes from the database.

```mermaid
flowchart TB
    Policy["System Safety & Output Schema"] --> Final["Final Image Instruction"]
    DBTemplate["1. Database Template Prompt"] --> Final
    Style["2. User-Selected Visual Style"] --> Final
    Draft["3. Current Work's Image Prompt"] --> Final
    References["4. Reference Image Execution Rules"] --> Final
    Story["5. Story & This Turn's New Requirements"] --> Final
    Negative["6. Prohibited Items & Copyright Constraints"] --> Final
```

Priority principles:

1. System safety rules and the output schema can never be overridden by a template.
2. The template prompt is the primary creative constraint on visual structure and visual language.
3. A visual style the user has explicitly chosen must enter the final request.
4. The current draft is responsible for this turn's detail refinement — it must not rewrite the template into an unrelated theme.
5. Reference images are multimodal visual facts, requiring the subject group, repeated patterns, composition density, line language, and color relationships to be preserved.
6. Never generate a logo, watermark, readable text, complete song lyrics, an unauthorized real artist's likeness, or a protected character.

## 8. Multimodal Reference Image Flow

```mermaid
sequenceDiagram
    actor User as "User"
    participant Web as "Studio UI"
    participant Media as "Media API / COS"
    participant Agent as "NFT Studio Agent"
    participant Fetch as "Image Fetcher"
    participant Model as "Image Edit Model"
    participant Bee as "COS"

    User->>Web: "Upload image / select post / select NFT"
    Web->>Media: "Upload or obtain a persistent URL"
    Media->>Bee: "Save the image"
    Bee-->>Web: "HTTPS URL"
    Web->>Agent: "reference_image_urls"
    Agent->>Fetch: "Download and validate the reference image"
    Fetch-->>Agent: "data URL / model-acceptable image input"
    Agent->>Model: "Template prompt + style + image input"
    Model-->>Agent: "Generated result"
    Agent->>Bee: "Upload the preview"
    Bee-->>Web: "Final preview URL"
```

If the image URL is unreachable, the format is unsupported, or the download times out, the fallback reason must be returned in the tool trace — it must never silently switch to text-only generation while claiming the reference image was used.

## 9. Structured Output and Model Fallback

The LLM Service validates structured results using a Pydantic schema, and is configured with retries, a fallback model, and a total timeout.

```mermaid
flowchart LR
    Call["Primary Model"] --> Valid{"JSON + Pydantic valid?"}
    Valid -->|"yes"| Result["Structured Result"]
    Valid -->|"no / timeout"| Retry["Retry or Fallback Model"]
    Retry --> Valid2{"Valid?"}
    Valid2 -->|"yes"| Result
    Valid2 -->|"no"| Rules["Deterministic Rule Fallback"]
```

- When the creative draft falls back, the user's input is preserved — no on-chain or asset result is fabricated.
- The Forge five-dimension analysis tolerates the nested `scores` structure the model occasionally returns, and uses rule-based scoring when validation fails.
- Model logs record the request target, model, status, trace ID, and duration; the Authorization header and image Base64 data must always be redacted.

## 10. The Boundary Between the Agent and Forge

```text
The Agent can:
  understand the story, ask questions, recommend templates, refine the work, request image generation, and suggest a score

The Agent cannot:
  directly deduct FAN, directly issue a Fragment, control a random roll, fake a Forge success, write to IPFS, or send a contract transaction

The Forge Service can:
  validate the session, compute probability, settle FAN/Credit, generate a secure random number, record the attempt, and issue a Fragment

The NFT Service can:
  validate a Forge SUCCESS, pin to IPFS, create an ERC-1155 type, mint, record the transaction, and handle a failed purchase
```

This boundary means that even if model output is unstable, it can never directly corrupt a balance, permissions, or an on-chain asset.

## 11. Fan Profile and Content Review

### Fan Profile Agent

```mermaid
flowchart LR
    Data["Contribution & Identity Data"] --> Score["Deterministic Scoring"]
    Score --> Classify["Profile Classification"]
    Classify --> Enrich["Optional LLM Explanation"]
    Enrich --> Recommend["Task Recommendation"]
    Recommend --> Persist["Save the Run"]
```

It explains growth and recommends tasks, but never directly issues FAN or writes to the contract.

### Content Review Agent

```mermaid
flowchart LR
    Input["Task Submission Content"] --> Normalize["Normalize"]
    Normalize --> Rules["Safety / Relevance Rules"]
    Rules --> LLM["Optional LLM Review"]
    LLM --> Validate["Structured Decision Validation"]
    Validate --> Audit["Review Record"]
```

The final task reward is issued by the task service based on the review result and idempotency rules.

## 12. Observability and Testing Focus

Key things to observe:

- Every node's start, end, duration, and `conversation_id`.
- The tool name, status, and summary — never logging the sensitive prompt attachment body.
- The LLM/image model's model name, request URL, HTTP status, trace ID, and duration.
- The reference-image count, format, and whether they actually entered the model request.
- The independent failure rate of image generation, COS upload, and structured validation.

Key things to test:

- Unauthorized template recommendation and a nonexistent template.
- No image generation when saving a template without a semantic change.
- Being able to generate again when the user repeatedly and explicitly requests it.
- Automatic generation on the second turn when there's no first image yet.
- Prompt priority among template, style, and reference image.
- Schema compatibility and fallback when the LLM returns nested or invalid JSON.
- State is not lost after a tool failure, and can be recovered on the next turn.

## 13. Suggested Tool Extensions

Without breaking the asset boundary, the following can be added:

- `search_fan_memory`: retrieves a user's authorized historical posts and favorites.
- `review_visual_rights_risk`: flags material and likeness risk, without producing a legal rights-clearance conclusion.
- `compare_image_versions`: compares composition, subject, style, and consistency with the reference image.
- `recommend_merch_format`: recommends among formats such as ticket stubs, badges, collectible cards, packaging, and figures.
- `prepare_social_copy`: generates community share copy based on an already-published work.

New tools must follow: minimal input, server-side permission re-check, structured result, idempotent side effects, and a visible tool trace.
