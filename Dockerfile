# syntax=docker/dockerfile:1
FROM node:24-slim AS build
ENV NEXT_TELEMETRY_DISABLED=1
RUN corepack enable
WORKDIR /src
COPY package.json pnpm-lock.yaml pnpm-workspace.yaml .npmrc ./
RUN --mount=type=secret,id=packages_token,env=PACKAGES_READ_TOKEN \
    echo "//npm.pkg.github.com/:_authToken=${PACKAGES_READ_TOKEN}" > "$HOME/.npmrc" \
    && pnpm install --frozen-lockfile \
    && rm "$HOME/.npmrc"
COPY . .
RUN pnpm build

FROM node:24-slim
WORKDIR /app
COPY --from=build --chown=1000:1000 /src/.next/standalone ./
USER 1000
ARG VERSION
ENV NODE_ENV=production \
    NEXT_TELEMETRY_DISABLED=1 \
    HOSTNAME=0.0.0.0 \
    PORT=3000 \
    SENTRY_RELEASE=$VERSION
EXPOSE 3000
CMD ["node", "server.js"]
