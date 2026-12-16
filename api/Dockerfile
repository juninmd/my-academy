FROM oven/bun:1.4.2-alpine AS builder
WORKDIR /usr/src/app

# Dependencies first (cacheable layer); scripts are skipped until sources exist.
COPY package.json bun.lock ./
RUN bun install --frozen-lockfile --ignore-scripts

COPY . .
# prisma.config.ts requires DATABASE_URL at generate time; no connection is made.
ENV DATABASE_URL="postgresql://build:build@localhost:5432/build"
RUN bun run build

# Production-only dependencies. The Prisma client is generated into
# node_modules/.prisma by the builder (the prisma CLI is a devDependency),
# so it is copied over instead of being generated again here.
FROM oven/bun:1.4.2-alpine AS prod-deps
WORKDIR /usr/src/app
COPY package.json bun.lock ./
RUN bun install --frozen-lockfile --production --ignore-scripts
COPY --from=builder /usr/src/app/node_modules/.prisma ./node_modules/.prisma

# Runtime image: no devDependencies (prisma CLI, nest CLI, vitest, eslint...).
# The local homologation stack (docker-compose.yml) builds the `builder`
# target instead, because it runs `prisma db push` and the seeds.
FROM oven/bun:1.4.2-alpine
WORKDIR /usr/src/app
ENV NODE_ENV=production
COPY --from=prod-deps /usr/src/app/node_modules ./node_modules
COPY --from=builder /usr/src/app/dist ./dist
COPY --from=builder /usr/src/app/prisma ./prisma
COPY --from=builder /usr/src/app/package.json /usr/src/app/prisma.config.ts ./
USER bun
EXPOSE 9000
HEALTHCHECK --interval=15s --timeout=5s --retries=5 CMD wget -qO- http://localhost:9000/health || exit 1
CMD ["bun", "dist/main.js"]
