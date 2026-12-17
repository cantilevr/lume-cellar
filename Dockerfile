# syntax=docker/dockerfile:1
FROM node:26-slim AS build
ENV NEXT_TELEMETRY_DISABLED=1
RUN npm install -g corepack@0.37.0 && corepack enable
WORKDIR /src
COPY package.json pnpm-lock.yaml pnpm-workspace.yaml .npmrc ./
RUN --mount=type=secret,id=packages_token,env=PACKAGES_READ_TOKEN \
    echo "//npm.pkg.github.com/:_authToken=${PACKAGES_READ_TOKEN}" > "$HOME/.npmrc" \
    && pnpm install --frozen-lockfile \
    && rm "$HOME/.npmrc"
COPY . .
RUN pnpm build

FROM node:26-slim
WORKDIR /app
COPY --from=build --chown=1000:1000 /src/.next/standalone ./
USER 1000
ARG VERSION
ENV NODE_ENV=production \
    NEXT_TELEMETRY_DISABLED=1 \
    PORT=3000 \
    SENTRY_RELEASE=lume-cellar@$VERSION
EXPOSE 3000
# Kubernetes sets HOSTNAME to the pod's name, over the image's, and server.js binds to it.
CMD ["sh", "-c", "HOSTNAME=0.0.0.0 exec node server.js"]
