# Conventions

The tools, what lint enforces, CI and deploys. They follow `lume-console`'s, except where a server-
rendered, public app differs.

## Tools

| Tool | For |
|---|---|
| Node 24, pnpm | As `package.json` names them |
| TypeScript, strict | Everything |
| Next.js, its App Router | Pages rendered on the server, Server Actions for the cart and a catalogue's next wines (see `patterns/rendering.md`) |
| `@cantilevr/lume-api-client` | The API's public endpoints, typed from its `public` spec, called from the server only |
| `@cantilevr/lume-tokens` | The design tokens, as CSS variables |
| Tailwind, shadcn | The components in `src/ui/`, as in Console |
| next-intl | Messages in Portuguese and English (see `patterns/language.md`) |
| Sentry | Errors from the server and the browser, in its EU region, with `sendDefaultPii` off, so no buyer's IP address, cookie or header is sent (see Running) |
| Vitest, Testing Library, MSW, Playwright | The tests (see `patterns/testing.md`) |
| ESLint, Prettier, commitlint | As in Console, with Console's rule that pages are made only of components |

## CI and versions

As Console's: `check`, `e2e`, `commitlint` and `version` on every pull request, each a required
check of the ruleset once it exists; a patch on every merge into the integration branch (doc-6).

## Deploys

| Environment | Address | Built from | API |
|---|---|---|---|
| Production | `cellar.lumeserve.com` | The version `lume-infra` names in `environments/production/lume-cellar/values.yaml`, an image built on a merge into the integration branch (doc-6, Versions); `main` is never built | `lume-api`'s service inside the cluster |

- An image, Next.js's `standalone` output on Node, built by CI and pushed to GitHub's registry;
  `lume-infra` runs it on the cluster with its own Helm chart, `charts/lume-cellar`, behind the
  Cloudflare Tunnel, as it does the API.
- It calls the API inside the cluster, at its service's address (`LUME_API_URL`), never through
  Cloudflare, so a page's calls stay on the cluster's network.
- One replica: the pages are rendered per request and hold nothing between requests.
- Each merge into the integration branch is a version, as Console's (doc-6, Versions): `version.yml`
  comments it, `release.yml` tags it and pushes the arm64 image to GHCR tagged with the version and
  the commit; run by hand, given the branch, it releases the head after a rebase onto `main`. Nothing
  runs on `main`.

## Running

The image is built once, before any environment's settings exist, so everything that differs by
environment is read on the server when it starts, never built in.

| Setting | Holds |
|---|---|
| `LUME_API_URL` | The API's service inside the cluster |
| `SITE_URL` | The address pages are served at, `https://cellar.lumeserve.com`, for canonical addresses, sitemaps and `og:image` |
| `SENTRY_DSN` | lume-cellar's Sentry project's DSN; without one, Sentry doesn't start |
| `SENTRY_ENVIRONMENT` | `production` |

- **Sentry's release** is the image's version, built in as `SENTRY_RELEASE`, since it's known when the
  image is built.
- **The browser's Sentry** gets the DSN, the environment and the release from the root layout, which
  reads them on the server and hands them to `SentryInit`, a Client Component, as props, so no
  `NEXT_PUBLIC_` variable is needed. The CSP's `connect-src` names the DSN's origin.
- **No IP, no cookie:** `sendDefaultPii` is off in both, and the project keeps no IP address
  (`lume-infra`).
- **The health path,** `/_health` (the folder `src/app/%5Fhealth/`, as Next.js writes a leading
  underscore), answers 200 with no body and calls nothing; an underscore can't be in a seller's
  address, so it's never a catalogue. The chart's probes read it.
- **One log line per page request,** JSON, on standard output, which Alloy sends to Grafana: written
  by the proxy, `{ time, level, id, method, path, language }`, the path without its query, and no
  cookie, IP or header. The id is Cloudflare's `CF-Ray`, or a new one without it, passed to the page
  as `x-request-id` and to Sentry as a tag. A failure adds a line, `level: error`, with the same id,
  from `instrumentation.ts`'s `onRequestError`. The health path and Next.js's own files
  (`/_next/static`, `/_next/image`) log nothing. The status isn't logged: Next.js's proxy runs before
  the page, and a failure has its own line.
- **No metrics:** the API's metrics already show each call lume-cellar makes.

## Security headers

The Content Security Policy carries a nonce made for each request, so it's set by the proxy,
`src/proxy.ts` (Next.js 16's name for middleware), which also passes the nonce to Next.js in the
request's headers; Next.js puts it on its own scripts. The other headers never change, so they're
set by `next.config`'s `headers()`.

| Header | Value |
|---|---|
| `Content-Security-Policy` | `default-src 'self'`; `script-src 'self' 'nonce-{nonce}' 'strict-dynamic'`; `style-src 'self' 'nonce-{nonce}'`; `style-src-attr 'unsafe-inline'`, since `next/image` writes `style` attributes; `img-src 'self'`, since photos come through `/_next/image`; `connect-src 'self'` and Sentry's ingest; `frame-ancestors 'none'`; `base-uri 'none'`; `form-action 'self'` |
| `Referrer-Policy` | `strict-origin-when-cross-origin`: a catalogue is public, and its address may be shared |
| `X-Content-Type-Options` | `nosniff` |
| `Permissions-Policy` | Camera, microphone, location and payment off |

The browser never calls the API: every call is made by the server, so the API needs no CORS for
lume-cellar.
