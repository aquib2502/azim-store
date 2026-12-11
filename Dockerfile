FROM node:22-bookworm-slim AS base
WORKDIR /app
ENV NEXT_TELEMETRY_DISABLED=1

FROM base AS deps
COPY package.json package-lock.json ./
RUN npm ci

FROM base AS build
# The /api/v1/store and /media rewrites are written into the build, so changing API_URL means
# building again. The server reads it when running too: give both the same value.
# "api" is the API's Compose service name. The build does not call it.
ARG API_URL=http://api:4000
ENV API_URL=$API_URL \
  NEXT_OUTPUT=standalone
COPY --from=deps /app/node_modules node_modules
COPY . .
RUN npm run build

FROM base
# SITE_URL is deliberately not set here: give it when running, or the server stops (see README.md).
ENV NODE_ENV=production \
  PORT=3000 \
  HOSTNAME=0.0.0.0 \
  API_URL=http://api:4000
# standalone has the server and its dependencies, but not the static files.
COPY --from=build /app/.next/standalone ./
COPY --from=build /app/.next/static .next/static
# The server may write only its own cache.
RUN mkdir -p .next/cache && chown node:node .next/cache
USER node
EXPOSE 3000
# robots.txt needs no API, so this asks only whether the app itself answers.
HEALTHCHECK --interval=30s --timeout=5s --start-period=30s --start-interval=2s --retries=3 \
  CMD ["node", "-e", "fetch(`http://127.0.0.1:${process.env.PORT}/robots.txt`).then((r) => process.exit(r.ok ? 0 : 1), () => process.exit(1))"]
CMD ["node", "server.js"]
