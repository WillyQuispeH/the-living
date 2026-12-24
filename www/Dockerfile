# syntax=docker/dockerfile:1
# Imagen de producción de The Living Co. (Next.js standalone).
# Se construye con `docker compose build www` desde la raíz del repo.

ARG NODE_VERSION=22-alpine

# ── Dependencias ────────────────────────────────────────────
FROM node:${NODE_VERSION} AS deps
WORKDIR /app
RUN apk add --no-cache libc6-compat
COPY package.json yarn.lock ./
RUN yarn install --frozen-lockfile --non-interactive && yarn cache clean

# ── Build ───────────────────────────────────────────────────
FROM node:${NODE_VERSION} AS builder
WORKDIR /app
COPY --from=deps /app/node_modules ./node_modules
COPY . .
# Las variables NEXT_PUBLIC_* se incrustan en el bundle: se pasan al construir.
ARG NEXT_PUBLIC_SITE_URL
# Sanity (valores públicos): los artículos se prerenderizan en el build.
ARG SANITY_PROJECT_ID
ARG SANITY_DATASET=production
ENV NEXT_PUBLIC_SITE_URL=${NEXT_PUBLIC_SITE_URL} \
    SANITY_PROJECT_ID=${SANITY_PROJECT_ID} \
    SANITY_DATASET=${SANITY_DATASET} \
    NEXT_TELEMETRY_DISABLED=1
# Llave secreta de Asset: se lee del .env sólo en este paso, no queda en la imagen.
RUN --mount=type=secret,id=www_env \
    ASSET_SECRET_KEY="$(sed -n 's/^ASSET_SECRET_KEY=//p' /run/secrets/www_env 2>/dev/null | tr -d "\r\"'")" yarn build

# ── Runtime ─────────────────────────────────────────────────
FROM node:${NODE_VERSION} AS runner
WORKDIR /app
ENV NODE_ENV=production \
    NEXT_TELEMETRY_DISABLED=1 \
    PORT=4300 \
    HOSTNAME=0.0.0.0

RUN addgroup -S -g 1001 nodejs && adduser -S -u 1001 -G nodejs nextjs

COPY --from=builder --chown=nextjs:nodejs /app/public ./public
COPY --from=builder --chown=nextjs:nodejs /app/.next/standalone ./
COPY --from=builder --chown=nextjs:nodejs /app/.next/static ./.next/static

# Formularios recibidos (si no hay SMTP configurado se guardan aquí).
RUN mkdir -p /app/data && chown nextjs:nodejs /app/data
VOLUME ["/app/data"]

USER nextjs
EXPOSE 4300
HEALTHCHECK --interval=30s --timeout=5s --start-period=20s --retries=3 \
  CMD wget -qO- http://127.0.0.1:4300/api/health || exit 1

CMD ["node", "server.js"]
