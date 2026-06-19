# ─── Stage 1: build ───────────────────────────────────────────────────
# Compile all three apps once. The output is fully self-contained JS
# (path aliases are rewritten to relative requires at compile time).
FROM node:20-alpine AS builder
WORKDIR /app

COPY package.json package-lock.json ./
RUN npm ci

COPY tsconfig*.json nest-cli.json ./
COPY libs ./libs
COPY apps ./apps
RUN npm run build

# ─── Stage 2: production runtime ──────────────────────────────────────
# Single slim image shared by api-gateway / wallet-service / worker.
# docker-compose overrides the command per service.
FROM node:20-alpine AS production
WORKDIR /app
ENV NODE_ENV=production

# Production dependencies only.
COPY package.json package-lock.json ./
RUN npm ci --omit=dev && npm cache clean --force

# Compiled output.
COPY --from=builder /app/dist ./dist

# Run as the non-root user shipped with the node image.
USER node

# Default command (api-gateway); overridden per service in compose.
CMD ["node", "dist/apps/api-gateway/apps/api-gateway/src/main"]
