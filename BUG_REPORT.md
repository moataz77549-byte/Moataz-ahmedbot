# Bug Report: Moataz AI Platform

## 1. Missing Features & Incomplete Implementations
*   **Missing LLM Providers**: The project specifications require OpenAI, Gemini, OpenRouter, Anthropic, Groq, DeepSeek, HuggingFace, and NVIDIA. However, `AiProviderType` enum and provider registry only implement OpenAI, Gemini, OpenRouter, and NVIDIA.
*   **Missing Frontend Application**: The `apps/web` client is just a Next.js boilerplate landing page and is completely missing the core views (Dashboard, Settings, Agents, and Integrations).

---

## 2. API Key Mandate Issues
*   **Hard Block**: The platform currently does not support running without provider API keys. If a key is missing from environment variables or vault, it sends undefined bearer tokens, resulting in 401 response crashes.
*   **Disabled Status Check**: The API lacks an endpoint to notify the client about which providers are configured vs. unconfigured/disabled.

---

## 3. TypeScript & Compilation Warnings
*   **Import Resolution**: NestJS modules in `apps/api/src/modules/integrations` sometimes fail to resolve relative imports when code is restructured.
*   **Strict Error Casting**: In `telegram.service.ts` or other promise-based catch blocks, catching `unknown` types throws `Property 'message' does not exist on type 'unknown'` unless cast to `(error as Error)`.
