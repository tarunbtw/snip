# ==============================================================================
# oxlinks — Production Multi-Stage Containerfile
# ==============================================================================

# --- Stage 1: Build Dependencies and Bundles ---
FROM node:20-alpine AS builder

WORKDIR /app

# Install dependencies first for optimal Docker layer caching
COPY package.json package-lock.json ./
COPY client/package.json ./client/
COPY server/package.json ./server/

RUN npm ci

# Copy full repository source
COPY client ./client
COPY server ./server

# Build both client (Vite) and server (TypeScript)
RUN npm run build

# Prune devDependencies for a lean production image
RUN npm prune --omit=dev

# --- Stage 2: Minimal Production Runtime ---
FROM node:20-alpine AS runner

WORKDIR /app

ENV NODE_ENV=production
ENV PORT=5001
ENV HOST=0.0.0.0

# Copy workspace package manifests
COPY package.json ./
COPY client/package.json ./client/
COPY server/package.json ./server/

# Copy production node_modules from builder
COPY --from=builder /app/node_modules ./node_modules

# Copy compiled backend and frontend bundles
COPY --from=builder /app/server/dist ./server/dist
COPY --from=builder /app/client/dist ./client/dist

# Expose default service port
EXPOSE 5001

# Container healthcheck
HEALTHCHECK --interval=30s --timeout=5s --start-period=5s --retries=3 \
  CMD wget --no-verbose --tries=1 --spider http://127.0.0.1:5001/api/health || exit 1

# Start the Fastify backend (which also serves the client SPA bundle)
CMD ["npm", "run", "start", "--workspace=server"]

