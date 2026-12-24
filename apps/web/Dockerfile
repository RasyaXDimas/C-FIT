FROM node:22.23.2-bookworm-slim AS base
WORKDIR /app
# Prisma's schema engine links against OpenSSL, which the slim image does not ship.
RUN apt-get update \
 && apt-get install -y --no-install-recommends openssl \
 && rm -rf /var/lib/apt/lists/*

FROM base AS deps
COPY package.json package-lock.json ./
RUN npm ci

# Also the image of the one-shot `migrate` service, which needs the Prisma CLI.
FROM base AS builder
ENV NEXT_TELEMETRY_DISABLED=1
COPY --from=deps /app/node_modules ./node_modules
COPY . .
# Must run before the build: the application imports the generated client.
RUN npx prisma generate
RUN npm run build

FROM node:22.23.2-bookworm-slim AS runner
WORKDIR /app
ENV NODE_ENV=production \
    NEXT_TELEMETRY_DISABLED=1 \
    PORT=3000 \
    HOSTNAME=0.0.0.0

RUN groupadd --system --gid 1001 nodejs \
 && useradd --system --uid 1001 --gid nodejs nextjs

COPY --from=builder --chown=nextjs:nodejs /app/.next/standalone ./
COPY --from=builder --chown=nextjs:nodejs /app/.next/static ./.next/static

# Holds an uploaded CV only while it is being parsed.
RUN mkdir -p /app/tmp && chown nextjs:nodejs /app/tmp

USER nextjs
EXPOSE 3000
CMD ["node", "server.js"]
