# Dependency Report: MoatazProject

## Package Management
- **Manager**: pnpm v11.8.0
- **Workspace**: Configured for `apps/*`, `packages/*`, `libs/*`.

## Key Dependencies
### Backend (`apps/api`)
- **Framework**: NestJS v11
- **ORM**: Prisma v6.19.3 (Downgraded from 7.x to resolve schema validation issues and ensure compatibility)
- **Database**: PostgreSQL (via Prisma), Redis (via `ioredis`)
- **Security**: `bcrypt`, `passport`, `jwt`
- **Integrations**: `@octokit/rest` (GitHub), `@qdrant/js-client-rest` (Vector DB)

### Frontend (`apps/web`)
- **Framework**: Next.js v16.2.9
- **UI/Styling**: Tailwind CSS v4, `clsx`, `tailwind-merge`
- **State/Data**: React Query v5, React Hook Form, Zod

## Resolved Conflicts
- **Prisma**: Downgraded `@prisma/client` and `prisma` CLI to `v6.19.3` to bypass strict `url` validation rules introduced in v7 that required significant schema refactoring.
- **Native Modules**: Approved build scripts for `bcrypt`, `prisma`, `sharp`, and `@scarf/scarf` to ensure they compile correctly on the deployment environment (e.g., Railway).
- **TypeScript/Jest**: Added `@types/jest` and configured `tsconfig.json` to handle test files properly, preventing them from blocking the main application build.

## Recommendations
- Run `pnpm up -i` periodically to keep minor versions updated.
- Monitor Prisma releases for a permanent fix or migration path for the v7 `url` datasource deprecation.
