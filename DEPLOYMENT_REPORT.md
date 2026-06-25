# Deployment Report: Moataz AI Platform

## 1. Local Infrastructure Configuration
*   **Docker Compose**: Configured in `docker-compose.yml` to provision:
    *   **PostgreSQL 15**: Primary relational database.
    *   **Redis 7**: Key-value cache and queue database.
*   **Vector Database**: A local Qdrant container or remote cloud instance (Qdrant Cloud) can be accessed via `QDRANT_URL`.

---

## 2. Docker & Multi-stage Builds
*   **Root Dockerfile**: Built on `node:22-alpine` using `pnpm` to install dependencies, run Turbo builds, and start the NestJS API application by default (`pnpm --filter api run start:prod`).
*   **Subproject Dockerfiles**: Separate `Dockerfile`s exist inside `apps/api/Dockerfile` and `apps/web/Dockerfile` for isolated cloud containerization.

---

## 3. Cloud Provider Deployment Setup
*   **Railway**: Configured with `railway.json` pointing to Dockerfile builds. The platform builds clean container layers and exposes endpoints.
*   **Render**: Supported by deploying `apps/api` as a Web Service and `apps/web` as a Web Service or Static Site.

---

## 4. Required Deployment Environment Variables
Ensure the following variables are configured in the cloud dashboard:

### Database & Cache
*   `DATABASE_URL`: `postgresql://user:password@host:5432/db`
*   `REDIS_URL`: `redis://host:6379` (or `REDIS_HOST` & `REDIS_PORT`)

### Authentication & Security
*   `JWT_SECRET`: Random 256-bit cryptographically secure string.
*   `JWT_EXPIRES_IN`: Expiration time format (e.g. `1d`, `7d`).
*   `VAULT_MASTER_KEY`: Cryptographically secure key for AES secret vault.

### AI Model Providers (Optional)
*   `OPENAI_API_KEY`, `GEMINI_API_KEY`, `OPENROUTER_API_KEY`, `ANTHROPIC_API_KEY`, `GROQ_API_KEY`, `DEEPSEEK_API_KEY`, `HUGGINGFACE_API_KEY`, `NVIDIA_API_KEY`
