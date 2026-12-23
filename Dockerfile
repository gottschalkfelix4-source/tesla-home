# syntax=docker/dockerfile:1

FROM node:24-bookworm-slim AS deps
WORKDIR /app
COPY package.json package-lock.json ./
RUN npm ci

FROM node:24-bookworm-slim AS builder
WORKDIR /app
ENV NEXT_TELEMETRY_DISABLED=1
COPY --from=deps /app/node_modules ./node_modules
COPY . .
RUN npm run build

FROM node:24-bookworm-slim AS runner
WORKDIR /app
ENV NODE_ENV=production
ENV NEXT_TELEMETRY_DISABLED=1
ENV PORT=8787
ENV HOSTNAME=0.0.0.0
ENV DATA_DIR=/data
ENV DEMO_MODE=true

RUN groupadd --system --gid 1001 tesla \
  && useradd --system --uid 1001 --gid tesla tesla \
  && mkdir -p /data \
  && chown tesla:tesla /data

COPY --from=builder /app/public ./public
COPY --from=builder --chown=tesla:tesla /app/.next/standalone ./
COPY --from=builder --chown=tesla:tesla /app/.next/static ./.next/static

USER tesla
EXPOSE 8787
VOLUME ["/data"]
HEALTHCHECK --interval=30s --timeout=5s --start-period=20s --retries=3 \
  CMD node -e "fetch('http://127.0.0.1:8787/api/health').then(r=>process.exit(r.ok?0:1)).catch(()=>process.exit(1))"

CMD ["node", "server.js"]
