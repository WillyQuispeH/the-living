# syntax=docker/dockerfile:1
# Sanity Studio de The Living Co. Es una SPA estática: se compila y se sirve con nginx (sin Node en runtime).
# SANITY_STUDIO_* se incrustan en el build; son valores públicos.

ARG NODE_VERSION=22-alpine

# ── Build ───────────────────────────────────────────────────
FROM node:${NODE_VERSION} AS builder
WORKDIR /app

COPY package.json yarn.lock ./
RUN yarn install --frozen-lockfile --non-interactive && yarn cache clean

COPY . .
ARG SANITY_STUDIO_PROJECT_ID
ARG SANITY_STUDIO_DATASET=production
ENV SANITY_STUDIO_PROJECT_ID=${SANITY_STUDIO_PROJECT_ID} \
    SANITY_STUDIO_DATASET=${SANITY_STUDIO_DATASET}
RUN test -n "$SANITY_STUDIO_PROJECT_ID" || { echo "Falta SANITY_PROJECT_ID en el .env de app-sanity"; exit 1; }
RUN yarn build

# ── Runtime (nginx sin root) ────────────────────────────────
FROM nginxinc/nginx-unprivileged:1.27-alpine AS runner
COPY --from=builder /app/dist /usr/share/nginx/html
COPY nginx.conf /etc/nginx/conf.d/default.conf
EXPOSE 4301
HEALTHCHECK --interval=30s --timeout=5s --start-period=10s --retries=3 \
  CMD wget -q -O /dev/null http://127.0.0.1:4301/health || exit 1
CMD ["nginx", "-g", "daemon off;"]
