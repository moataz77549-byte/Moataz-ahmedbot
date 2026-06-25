FROM node:22-alpine

RUN corepack enable

WORKDIR /app

COPY . .

RUN pnpm install --frozen-lockfile || pnpm install

RUN pnpm build

EXPOSE 3000

CMD ["pnpm","--filter","api","run","start:prod"]
