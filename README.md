# Fanora

FANORA
Fanora — let passion become identity, let stories become works.
Project site: <https://fanora-orpin.vercel.app>

## Project Introduction

Fanora is an AI co-creation platform that connects fans, stories, and digital collectibles.

Every act of participation, interaction, and companionship becomes part of a fan's growth journey.

The AI Agent turns personal experiences and emotional memories into exclusive digital keepsakes, giving every passion a unique identity, a permanent record, and verifiable value.

## Project Positioning

### Fanora is an AI co-creation and digital identity platform built for fan communities.

It is not simply an AI image-generation tool, nor is it an NFT platform centered on trading and speculation.
Fanora aims to solve a long-standing problem:

#### Fans invest time, emotion, and companionship, but these precious contributions are often never durably recorded, and never form an identity or memory that truly belongs to them.

In today's fan ecosystem:
Fans express their passion through check-ins, interactions, content creation, event participation, and community contributions, but this growth journey is usually scattered across different platforms and hard to consolidate into a lasting identity;
Traditional membership systems depend on a single platform — as platforms change, accounts migrate, or services shut down, the honors and experiences accumulated in the past can gradually disappear;
AI creation tools can generate content, but lack any understanding of a fan's story, emotional experiences, and community relationships;
Digital collectible platforms emphasize ownership and trading of works, but lack genuine fan relationships, growth journeys, and emotional connection.
For this reason, Fanora aims to connect fan growth, community relationships, AI creation, and digital collectibles, so that every act of participation has meaning and every passion is recorded.
Within Fanora:

### A fan's interactions and contributions gradually form a unique community identity;

The AI Agent understands personal experiences and fan stories, and turns memories into exclusive digital keepsakes;
Every work is not just an image or a collectible, but an important milestone in the fan's journey.
Fanora's core philosophy:
Let passion be recorded, let identity be recognized, let memory find a home.
In short:
The simplicity of Web2 + AI-driven personalized creation + the digital ownership and long-term verifiability that Web3 brings.

[Live Demo](https://fanora-orpin.vercel.app/) · [Full Project Overview](docs/produce/README.md) · [System Architecture](docs/produce/ARCHITECTURE.md) · [AI Agent Design](docs/produce/AI_AGENT_DESIGN.md)

![Fanora project homepage](docs/image.png)
![alt text](docs/image2.png)
![ai agent NFT creation](docs/image3.png)

## Why Fanora

A fan's check-ins, creations, and interactions within a community usually cannot be consolidated into a lasting asset; traditional NFT tools, on the other hand, often just generate a single image with no story behind it. Fanora connects these two paths into a single closed loop:

```mermaid
flowchart LR
    A["Community Contribution"] --> B["FAN & Membership Growth"]
    B --> C["AI Agent Co-Creates Story & Visuals"]
    C --> D["Memory Forge Minting Decision"]
    D --> E["IPFS + Monad NFT"]
    E --> F["Gallery Collection & FAN Purchase"]
    F --> B
```

## 3-Minute Experience Path

1. Connect your wallet and sign in to activate your official Monad membership identity.
2. Enter the community to check in or complete tasks, earning FAN and membership growth.
3. On `/collections/create`, have a multi-turn conversation with the Agent, choose a visual template and reference images, and generate an NFT preview.
4. Review the AI's five-dimension analysis and suggested minting parameters, then confirm publication and execute Memory Forge.
5. Once minted, the work is pinned to IPFS and minted as a Monad ERC-1155 token; it can then be displayed, collected, and purchased in the Gallery.

## Core Capabilities

- **On-chain fan identity**: wallet login, official membership, dynamic membership card, and non-transferable ERC-721 SBT.
- **Contribution & growth**: community, replies, tasks, check-ins, FAN transaction history, lifetime level, and leaderboard.
- **AI NFT Studio**: LangGraph multi-turn state, database-backed visual templates, reference images, multimodal image generation, and tool calling.
- **Memory Forge**: five-dimension scoring, suggested mint quantity and price, auditable success/failure determination, and Fragment compensation.
- **NFT minting & collecting**: COS business images, Pinata IPFS, Monad ERC-1155, Gallery, likes, collecting, and FAN purchases.

## Technical Architecture

| Layer        | Technology                                                    |
| ------------ | -------------------------------------------------------------- |
| Frontend     | Next.js 15, React 19, TypeScript, RainbowKit, wagmi, viem      |
| Backend      | FastAPI, Python 3.13, SQLModel, Pydantic, Alembic               |
| AI Agent     | LangGraph, LangChain Core, OpenAI-compatible LLM / Image Model |
| Data & Media | PostgreSQL, optional Redis/Valkey, COS, Pinata IPFS             |
| Blockchain   | Monad Testnet, ERC-721 Membership SBT, ERC-1155 Collectibles    |

## Local Setup

Requirements: Node.js `>= 20.11`, Python `>= 3.13`, `uv`, PostgreSQL.

```bash
# Backend
cd backend
cp .env.example .env
make install
make migrate
make dev
```

```bash
# Frontend
cd frontend
cp .env.example .env.local
npm install
npm run dev
```

Visit `http://localhost:3000`; the backend API docs are available at `http://localhost:8000/docs`.

## Documentation Guide

| Document                                        | Who it's for              | Content                                          |
| ------------------------------------------------ | -------------------------- | ------------------------------------------------- |
| [Project Overview](docs/produce/README.md)       | Judges, product, developers | Problem, solution, MVP path, key highlights, and scope boundaries |
| [Function Tree](docs/produce/FUNCTION_TREE.md)    | Judges, QA, product         | Pages, features, APIs, and role boundaries        |
| [System Architecture](docs/produce/ARCHITECTURE.md) | Architects, developers   | Layering, data source of truth, key sequences, contracts, and failure boundaries |
| [AI Agent Design](docs/produce/AI_AGENT_DESIGN.md) | AI, backend developers   | LangGraph State, Node, Tool, Prompt, and model fallback |
| [System Requirements](docs/produce/SYSTEM_REQUIREMENTS.md) | Product, QA, reviewers | MVP scope, functional requirements, non-functional requirements, and acceptance criteria |

## Project Structure

```text
Fanora/
├── frontend/          # Next.js web app, wallet, and Web3 interaction
├── backend/           # FastAPI, LangGraph, business services, and data models
├── contracts/         # Solidity, Hardhat, Monad contracts
├── shared/contracts/  # ABIs and deployment manifests shared between frontend and backend
└── docs/produce/      # Hackathon project documentation
```

Fanora's core is not "yet another AI image-generation page," but rather forming a continuous loop of fan contribution, identity growth, story co-creation, minting strategy, and on-chain collecting.
