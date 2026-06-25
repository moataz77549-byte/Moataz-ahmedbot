# Architecture Report: Moataz AI Platform

## 1. Monorepo Organization
The Moataz AI Platform is structured as a modular monorepo using **pnpm workspaces** and **Turborepo** for build pipeline orchestration.

```
moataz-platform/
├── apps/
│   ├── api/             # NestJS backend application
│   └── web/             # Next.js App Router frontend application
├── package.json         # Workspace configuration
├── pnpm-workspace.yaml  # Workspace package mapping
└── turbo.json           # Turborepo task runner configuration
```

---

## 2. Backend Architecture (`apps/api`)
The backend is built with **NestJS**, following a modular structure. 

### Core Modules:
*   **IAM (Identity & Access Management)**: Manages JWT authentication, token refresh, and registration.
*   **RBAC (Role-Based Access Control)**: Enforces resource-level actions via roles and permissions.
*   **Vault**: Handles high-security cryptographic functions (AES-256-CBC) to encrypt/decrypt sensitive credentials (e.g. provider API keys).
*   **AI Gateway**: The central routing engine for LLM requests (supporting OpenAI, Gemini, OpenRouter, and NVIDIA). Integrates circuit breaking, token tracking, and daily/monthly quotas.
*   **Integrations**: Interfaces with external platform APIs:
    *   **GitHub**: Repository listing, PR creation, and issue dispatch.
    *   **Railway**: Cloud infrastructure deployment trigger and variables manager.
    *   **Telegram**: Webhook handler and bot alert broadcaster.
*   **Brain**: Semantic memory engine utilizing **Qdrant** for vector embeddings and contextual RAG.
*   **Audit**: Logging ledger storing action metadata, IP addresses, and User Agents.

---

## 3. Frontend Architecture (`apps/web`)
The frontend is a **Next.js 16 (App Router)** application styled with **Tailwind CSS v4**.
*   **Current State**: Basic landing page boilerplate.
*   **Planned State**: A single-page dashboard app supporting views for Overview, Command Chat, Integrations, Agent directives, and Settings. Includes a welcome flow overlay checking for API keys.

---

## 4. Database & Storage Architecture
*   **Primary DB**: PostgreSQL, managed via **Prisma ORM**.
*   **Vector DB**: Qdrant, accessed via `@qdrant/js-client-rest` for semantic memory queries.
*   **Cache DB**: Redis, accessed via `ioredis` (for session token storage and rate limiting).
