# Roadmap: Moataz AI Platform Production Hardening

## Phase 1: Environment & Dependency Hardening
*   [x] Fix invalid workspace configuration in `pnpm-workspace.yaml`.
*   [x] Reconcile Prisma v6/v7 relations schema issues.
*   [x] Resolve local package dependencies installations timeout issues.
*   [ ] Configure robust `.env.example` configurations.

---

## Phase 2: Backend Provider Extensions & Resiliency
*   [ ] Extend `AiProviderType` with Anthropic, Groq, DeepSeek, and HuggingFace.
*   [ ] Write NestJS provider classes for the four new engines.
*   [ ] Refactor `AiGatewayService` and registry to make keys optional and disable missing providers gracefully.
*   [ ] Implement API validation endpoints checking key configuration statuses.

---

## Phase 3: Next.js Frontend Dashboard & Onboarding Flow
*   [ ] Design single-page responsive client layout in `apps/web`.
*   [ ] Build onboarding Welcome modal flow stating: *"You can add providers now or later."*
*   [ ] Make Welcome flow strictly dismissible (non-blocking) to allow Dashboard, Settings, Agents, and Integrations access.
*   [ ] Implement Arabic localization support (`dir="rtl"`) and Dark/Light theme toggle.

---

## Phase 4: Production Audits & Deployment Validation
*   [ ] Build containerized builds via Dockerfile and test locally.
*   [ ] Configure automated database migrations deploy scripts.
*   [ ] Validate zero-provider-key startup and verify security audit logs work.
