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
| Sentry | Errors from the server and the browser, in its EU region, with `sendDefaultPii` off, so no buyer's IP address is kept |
| Vitest, Testing Library, MSW, Playwright | The tests (see `patterns/testing.md`) |
| ESLint, Prettier, commitlint | As in Console, with Console's rule that pages are made only of components |

## CI and versions

As Console's: `check`, `e2e`, `commitlint` and `version` on every pull request, each a required
check of the ruleset once it exists; a patch on every merge into the integration branch (doc-6).

## Deploys

| Environment | Address | Built from | API |
|---|---|---|---|
| Production | `cellar.lumeserve.com` | `main` | `lume-api`'s service inside the cluster |

- An image, Next.js's `standalone` output on Node, built by CI and pushed to GitHub's registry;
  `lume-infra` runs it on the cluster with its own Helm chart, `charts/lume-cellar`, behind the
  Cloudflare Tunnel, as it does the API.
- It calls the API inside the cluster, at its service's address (`LUME_API_URL`), never through
  Cloudflare, so a page's calls stay on the cluster's network.
- One replica: the pages are rendered per request and hold nothing between requests.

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
