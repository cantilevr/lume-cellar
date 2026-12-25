# Conventions

The tools, what lint enforces, what review keeps, when a comment is written, CI, Renovate and
deploys. They follow `lume-console`'s, except where a server-rendered, public app differs.

## Tools

| Tool | For |
|---|---|
| Node 26, pnpm | As `package.json` names them |
| TypeScript, strict | Everything |
| Next.js, its App Router | Pages rendered on the server, Server Actions for the cart and a catalogue's next wines (see `patterns/rendering.md`) |
| `@cantilevr/lume-api-client` | The API's public endpoints, typed from its `public` spec, called from the server only |
| `@cantilevr/lume-tokens` | The design tokens: CSS variables, the breakpoints as a Tailwind plugin, and the same values in a TypeScript module for the images' `sizes` |
| Tailwind, shadcn | The components in `src/ui/`, as in Console |
| next-intl | Messages in Portuguese and English (see `patterns/language.md`) |
| Sentry, `@sentry/nextjs` | Errors from the server and the browser, in its EU region, with no buyer's IP address, cookie or header (see Running). Without `withSentryConfig`, its build wrapper: no source maps are uploaded, and the build needs no Sentry token |
| `lucide-react` | Icons, as in Console |
| `sharp` | A link preview's image, drawn from the photo or logo (see `patterns/search.md`) |
| Vitest, Testing Library, MSW, Playwright | The tests (see `patterns/testing.md`) |
| ESLint, Prettier, commitlint | As in Console (see Rules lint enforces), with Next.js's own plugin, `@next/eslint-plugin-next` |

`AGENTS.md` is written and kept current by `next dev` (Next.js's `agentRules` and
`experimental.agentUpgrade`, both on by default): it points agents at the docs bundled with the
installed Next.js, and at its upgrade reminders. It's committed, and `CLAUDE.md` imports it. Upgrades
themselves still come from Renovate.

## Rules lint enforces

Console's code style and rules (its `docs/conventions.md`, Code style), in `eslint.config.js`, with
what lume-cellar's layout changes (see `patterns/layout.md`):

- **Boundaries** (`eslint-plugin-boundaries`); a file outside `app/`, `features/`, `platform/` and
  `ui/` is refused, except `src/proxy.ts` and `src/instrumentation.ts`, which Next.js needs there:

  | From | May import |
  |---|---|
  | `proxy.ts`, `instrumentation.ts` | `platform/` |
  | `app/` | `app/`, `platform/`, `ui/`, a feature's `index.ts` |
  | A feature's `model/` | its own `model/`, another feature's `index.ts` |
  | A feature's `api/` | its own `api/` and `model/`, `platform/`, another feature's `index.ts` |
  | A feature's `components/` | its own `components/` and `model/`, `platform/`, `ui/`, another feature's `index.ts` |
  | The rest of a feature | all of its own files, `platform/`, `ui/`, another feature's `index.ts` |
  | `platform/` | `platform/`, `ui/` |
  | `ui/` | `ui/` |

- **The API client** is imported only by a feature's `api/` and by `platform/`
  (`no-restricted-imports`, and `no-restricted-syntax` for `import()`).
- **Pages and feature components** (every `.tsx` file in `app/` and in a feature) use no HTML
  elements, `<div>`, `<motion.div>` or `<svg:path>` (`no-restricted-syntax`), and pass no `className`
  or `style` (`react/forbid-component-props`; one passed through a spread is left to review). The
  root layout's `<html>` and `<body>` come from `ui/`'s `Document`.
- **Named exports only,** except where Next.js or a tool needs a default: `app/`'s `page`, `layout`,
  `not-found`, `error`, `global-error` and `opengraph-image`, and `app/robots.ts`; next-intl's
  `app/i18n.ts`; the `*.config.ts` files (`import-x/no-default-export`).
- **Imports:** one sorted block; `@/` across folders, `./` within one, except in `ui/`
  (`simple-import-sort`, `no-restricted-imports` on `..`, `lume/no-alias-within-folder`).
- **TypeScript:** `type`, never `interface`, except to augment a library's types, as
  `app/i18n.ts` does next-intl's `AppConfig`; no `enum`; no `any`; no `!`; exhaustive
  `switch`es; nothing a library marks deprecated (typescript-eslint).
- **Components** are `function` declarations (`react/function-component-definition`); `async` and
  `await`, never `.then` (`promise/prefer-await-to-then`).

## Kept by review

- **Constants:** a module-level `const` whose value is a fixed literal (a number, a string, a
  regular expression, or one built only from these and other such constants) is named in
  `UPPER_SNAKE_CASE`: `ADDED_FOR`, `MAX_LINES`, `REQUEST_ID_HEADER`. Objects, arrays, functions and
  values computed at run time stay `camelCase`, and so do the exports Next.js reads by their names
  (`config`, `dynamic`, `size`, `contentType`).
- **Blank lines:** one blank line separates a file's logical parts: its top-level declarations, and
  within a function its steps, such as the state its hooks hold, each effect, and what it returns.
  Lines that do one thing together stay together.

## Comments

As Console's (its `docs/conventions.md`, Code style), which keeps doc-7 (Comments), and kept by
review, not lint:

- A comment is written only where it's strictly necessary: for what the code can't already say, a
  unit, a non-obvious constraint, a measured reason for an unusual choice, a pointer to the doc that
  explains it, or a script's usage. In practice, almost none.
- A comment justifies the line it sits on, or the one below it. None heads a function, a component
  or a type to describe it: a reason that holds goes on the line it explains, and one with no line
  to pin to isn't written.
- No narrating, no comment that restates its name or the line below it, none on where a value came
  from or why a change was made, and no section banners: that belongs in these docs or the pull
  request. Long reasoning goes in a doc, and the comment points to it.
- Directives aren't comments in this sense, and stay: `eslint-disable` with its reason,
  `@vitest-environment`, the `Dockerfile`'s `syntax`. Generated code (`*.gen.*`) and `next-env.d.ts`,
  which Next.js writes, are left as they are.

## CI and versions

As Console's: `check`, `e2e`, `commitlint` and `version` on every pull request, each a required
check of the ruleset once it exists; a patch on every merge into the integration branch (doc-6).

- `check.yml`'s `check` job runs the format check, lint, the type check, Vitest and the build;
  its `e2e` job builds the app and runs Playwright against it, on an arm64 runner
  (`ubuntu-24.04-arm`), as Console's, for the API's arm64 image: it logs in to GHCR, starts the API
  with `pnpm e2e:up` (see `patterns/testing.md`), and prints its containers' logs when a step fails.
  Both jobs install the `@cantilevr` packages from GitHub Packages with `PACKAGES_READ_TOKEN`, a
  repository secret holding a `read:packages` token, which also pulls the API's image.
- `.githooks/pre-commit` runs the `check` job's format check, lint, type check and Vitest before every
  commit, on the whole repo as the commit would hold it: the staged content, copied to a temporary
  folder. It refuses the commit when one fails or when the installed dependencies are out of date, and
  never changes or stages a file. The build and the end-to-end tests stay in CI, and so does refusing a
  `package.json` committed without its `pnpm-lock.yaml`, which CI's install does.
- `commitlint.yml` checks every commit and the pull request's title.
- Every job that runs Node takes it with `actions/setup-node`, from `package.json`'s `engines`, so CI
  runs Node 26, as the image does.

## Renovate

As Console's (its `docs/conventions.md`, Renovate): `renovate.json` groups minor and patch updates
into one pull request a week, and gives each new `@cantilevr` package version a pull request of its
own as soon as it's published; `pnpm-workspace.yaml` exempts them from pnpm's release-age wait, so
that pull request can install it. Renovate reads them from GitHub Packages with
`PACKAGES_READ_TOKEN`, an org secret in Mend's developer portal holding a `read:packages` token,
named in `renovate.json`'s `hostRules`. A regex manager updates the commitlint version pinned in
`.githooks/` and the workflows. A pull request that changes `renovate.json` also runs
`renovate-config-validator`. shadcn's components, copied into `src/ui/`, are updated by hand, as
Console's are.

## Deploys

| Environment | Address | Built from | API |
|---|---|---|---|
| Production | `cellar.lumeserve.com` | The version `lume-infra` names in `environments/production/lume-cellar/values.yaml`, an image built on a merge into the integration branch (doc-6, Versions); `main` is never built | `lume-api`'s service inside the cluster |

- An image, Next.js's `standalone` output on Node, built by CI and pushed to GitHub's registry;
  `lume-infra` runs it on the cluster with its own Helm chart, `charts/lume-cellar`, behind the
  Cloudflare Tunnel, as it does the API.
- The `Dockerfile` installs and builds inside Docker, on `node:26-slim`, with pnpm from Corepack as
  `package.json` names it; Node 26 ships no Corepack, so the `Dockerfile` installs it from npm, at a
  pinned version. `PACKAGES_READ_TOKEN` reaches `pnpm install` as a BuildKit secret,
  `packages_token`, so it's in no layer. The image holds only the `standalone` output, run as uid
  1000, which owns it, so Next.js can write its image cache, and the sitemap index's data cache, in
  `.next/cache`. It listens on port 3000 on every interface: its command sets `HOSTNAME=0.0.0.0`,
  since Kubernetes sets `HOSTNAME` to the pod's name, over the image's, and Next.js's server binds
  to it. It carries its Sentry release, `lume-cellar@<version>`, as `SENTRY_RELEASE`, from the
  `VERSION` build argument.
- It calls the API inside the cluster, at its service's address (`LUME_API_URL`), never through
  Cloudflare, so a page's calls stay on the cluster's network.
- One replica: the pages are rendered per request and hold nothing between requests; only the
  sitemap index's calls to the API are kept, for an hour (see `patterns/search.md`, Sitemaps).
- Each merge into the integration branch is a version, as Console's (doc-6, Versions): a patch on
  every merge, 0.1.0 first, computed by `scripts/version.sh`. `version.yml` comments the version a
  pull request releases; `release.yml`, once it merges, builds the arm64 image on an arm64 runner,
  pushes it to `ghcr.io/cantilevr/lume-cellar` tagged with the version and the commit SHA, and only
  then tags the merge commit `v<version>` with a GitHub release, so a failed build leaves no tag.
  Nothing runs on `main`, and nothing is written back to the repo.
- Once released, the version is recorded where production reads it, as `lume-api`'s is (doc-6, Until
  staging exists): `release.yml`'s `record` job, as `lume-bot` with a token for `lume-infra` alone
  (`LUME_BOT_CLIENT_ID`, `LUME_BOT_PRIVATE_KEY`), runs `scripts/record-version.sh`, which sets
  `image.tag` in `environments/production/lume-cellar/values.yaml` on `lume-infra`'s branch of the
  same name, made from `main` if it has none, in one commit, `LUME-<n>: record lume-cellar
  <version>`, the task taken from the pull request's title, or on a rebuild from its head commit's
  subject. A push that loses a race fetches again and retries; a version already recorded, or older
  than the one recorded (a failed run re-run after a later merge), commits nothing. A failed build
  records nothing.
- After an integration branch rebases onto `main` (doc-6, Tasks with no milestone), its head has no
  release. A rebuild is as Console's (its `docs/conventions.md`, Deploys): `release.yml` run by hand,
  given the branch, releases its head as a merge would, with the notes "Rebuild of <branch> at
  <short sha> (patch)", and records it the same way. It refuses `main`, `refs/…`, a task branch, a
  Renovate branch, a branch that doesn't exist, and a head already tagged `v…`:
  `scripts/rebuild-target.sh` decides, before the commit is checked out, which commit it releases or
  why it refuses. A failed run is recovered with "Re-run failed jobs". GitHub runs a workflow by hand
  only once it's on the default branch, so the first rebuild waits for `main`'s first fast-forward.

  ```sh
  gh workflow run release.yml -f branch=<integration branch>
  ```

## Running

The image is built once, before any environment's settings exist, so everything that differs by
environment is read on the server when it starts, never built in.

| Setting | Holds |
|---|---|
| `LUME_API_URL` | The API's service inside the cluster |
| `SITE_URL` | The address pages are served at, `https://cellar.lumeserve.com`, for canonical addresses, sitemaps and `og:image` |
| `SENTRY_DSN` | lume-cellar's Sentry project's DSN; without one, Sentry doesn't start. With one that isn't a DSN (an address with the project's key and, last in its path, its id), Sentry doesn't start either, and `instrumentation.ts` writes an error line saying so |
| `SENTRY_ENVIRONMENT` | `production` |
| `LUME_TEST_FAILURES` | `1` in the end-to-end tests alone, which turns on `/_fail` (see `patterns/testing.md`); unset everywhere else |

- **Sentry's release** is the image's version, prefixed `lume-cellar@` (`lume-cellar@0.1.0`), built in
  as `SENTRY_RELEASE`, since it's known when the image is built. Sentry's releases are shared by the
  organisation's projects, and lume-site's versions are numbered as lume-cellar's.
- **The browser's Sentry** gets the DSN, the environment and the release from the root layout, which
  reads them on the server and hands them to `SentryInit`, a Client Component, as props, so no
  `NEXT_PUBLIC_` variable is needed. The CSP's `connect-src` names the DSN's origin. Both are read
  once by each of the server's bundles, as they load. `SentryInit` loads the SDK only when there's a
  DSN, after the page, so a buyer's first load carries none of it, with errors alone: no tracing, no
  replay, and no sessions, which would ask Sentry to keep the buyer's IP. Its `request_id` is the id
  of the request that loaded the document; after a navigation inside the app, it stays that one.
- **No IP, no cookie, no header:** both SDKs are given `dataCollection: { userInfo: false, cookies:
  false, httpHeaders: false }` (Sentry 11's replacement for `sendDefaultPii`, whose defaults collect
  all three), so no event carries the buyer's IP, cookie or header, and the browser doesn't ask Sentry
  to infer the IP. The project keeps no IP address either (`lume-infra`).
- **Who sends a failure:** a failure on the server is sent by `instrumentation.ts`'s `onRequestError`,
  with `captureException` and the tag `request_id`, not `@sentry/nextjs`'s `captureRequestError`,
  which sends every header of the request. A failure a page shows without, rather than failing, is
  sent by `platform/observability/`'s `reportFailure`, the same way, with what it was doing as its
  context: a link preview's image that can't be read, and the header's count on the catalogue and a
  wine's page (see `patterns/cart.md`). The error page sends only an error thrown in the
  browser, one without a `digest`, so each failure is sent once. A Client Component that fails both
  while rendered on the server and again in the browser is two failures, and sends two events.
- **The health path,** `/_health` (the folder `src/app/%5Fhealth/`, as Next.js writes a leading
  underscore), answers 200 with no body and calls nothing; an underscore can't be in a seller's
  address, so it's never a catalogue. The chart's probes read it.
- **One log line per page request,** JSON, on standard output, which Alloy sends to Grafana: written
  by the proxy, `{ time, level, id, method, path, language }`, the path without its query, the
  language asked (see `patterns/language.md`), and no cookie, IP or header. The id is Cloudflare's
  `CF-Ray`, or a new one without it, passed to the page as `x-request-id` and to Sentry as a tag. A
  failure adds a line, `{ time, level: "error", id, method, path, error }`, with the same id and the
  error's message, from `instrumentation.ts`'s `onRequestError`; Next.js also writes its own, not
  JSON, on standard error. A link preview's image that can't be read adds its own error line (see
  `patterns/search.md`), and so does the header's count when the cart's wines can't be read,
  `{ time, level: "error", id, error, address }`, from `reportFailure`. The health path and
  Next.js's own files (`/_next/static`, `/_next/image`) log nothing. The status isn't logged:
  Next.js's proxy runs before the page, and a failure has its own line.
- **No metrics:** the API's metrics already show each call lume-cellar makes.

## Security headers

The Content Security Policy carries a nonce made for each request, 16 random bytes in base64, so
it's set by the proxy, `src/proxy.ts` (Next.js 16's name for middleware), which also passes the
policy to Next.js in the request's headers; Next.js reads the nonce from it and puts it on its own
scripts. The proxy builds it with `platform/security/`'s `contentSecurityPolicy`, and runs on every
path but Next.js's static files and images (`/_next/static`, `/_next/image`), which a policy doesn't
govern. The other headers never change, so they're set by `next.config`'s `headers()`, on every
path.

| Header | Value |
|---|---|
| `Content-Security-Policy` | `default-src 'self'`; `script-src 'self' 'nonce-{nonce}' 'strict-dynamic'`, and `'unsafe-eval'` under `next dev` alone, which React's development build needs; `style-src 'self' 'nonce-{nonce}'`, and under `next dev` `'self' 'unsafe-inline'` instead, since Next.js's dev overlay writes `<style>` without the nonce and a browser ignores `'unsafe-inline'` beside one; `style-src-attr 'unsafe-inline'`, since `next/image` writes `style` attributes; `img-src 'self'`, since photos come through `/_next/image`; `connect-src 'self'` and Sentry's ingest, once Sentry starts; `frame-ancestors 'none'`; `base-uri 'none'`; `form-action 'self'` |
| `Referrer-Policy` | `strict-origin-when-cross-origin`: a catalogue is public, and its address may be shared |
| `X-Content-Type-Options` | `nosniff` |
| `Permissions-Policy` | Camera, microphone, location and payment off: `camera=(), microphone=(), geolocation=(), payment=()` |

The browser never calls the API: every call is made by the server, so the API needs no CORS for
lume-cellar.
