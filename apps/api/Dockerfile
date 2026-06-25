FROM node:20-alpine AS builder
WORKDIR /app
RUN npm install -g pnpm@11.8.0
COPY pnpm-workspace.yaml package.json pnpm-lock.yaml ./
COPY apps/api/package.json ./apps/api/package.json
RUN pnpm install --frozen-lockfile
COPY . .
RUN cd apps/api && npx prisma generate
RUN pnpm turbo run build --filter=api

FROM node:20-alpine AS runner
WORKDIR /app
RUN npm install -g pnpm@11.8.0
COPY --from=builder /app/node_modules ./node_modules
COPY --from=builder /app/package.json ./
COPY --from=builder /app/pnpm-lock.yaml ./
COPY --from=builder /app/pnpm-workspace.yaml ./
COPY --from=builder /app/apps/api/package.json ./apps/api/package.json
COPY --from=builder /app/apps/api/dist ./apps/api/dist
COPY --from=builder /app/apps/api/prisma ./apps/api/prisma
COPY --from=builder /app/scripts ./scripts
EXPOSE 3000
CMD ["pnpm", "--filter", "api", "run", "start:prod"]
