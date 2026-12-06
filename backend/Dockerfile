# ── Build stage ───────────────────────────────────────────────
FROM node:20-alpine AS builder
WORKDIR /app

COPY package*.json .npmrc ./
RUN npm ci --omit=dev

COPY prisma ./prisma
RUN npx prisma generate

COPY src ./src

# ── Production image ──────────────────────────────────────────
FROM node:20-alpine
WORKDIR /app
ENV NODE_ENV=production

# Non-root user for security
RUN addgroup -S eta && adduser -S eta -G eta

COPY --from=builder /app/node_modules ./node_modules
COPY --from=builder /app/prisma ./prisma
COPY --from=builder /app/src ./src
COPY package.json ./

# Create writable dirs
RUN mkdir -p uploads/avatars uploads && chown -R eta:eta /app

USER eta

EXPOSE 4000
CMD ["node", "src/server.js"]
