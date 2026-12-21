# Rendering

Every page is rendered on the server, for each request, from the API's public endpoints.

```mermaid
sequenceDiagram
  autonumber
  actor B as Buyer
  participant CF as Cloudflare
  participant N as lume-cellar
  participant API as lume-api, in the cluster
  B->>CF: GET cellar.lumeserve.com/quinta-x?grape=Touriga Nacional
  CF->>N: through the tunnel
  N->>API: GET /cellar/sellers/quinta-x
  N->>API: GET /cellar/sellers/quinta-x/wines?grape=..., Accept-Language pt
  alt 404 cellar.seller.not_found
    N-->>B: 404, "This catalogue doesn't exist"
  end
  N-->>B: 200, the page, in Portuguese
```

- **No cache for pages.** Each request reads the API, with `cache: 'no-store'`, so a wine published
  in Console shows on the next load. Pages send `Cache-Control: private, no-store`, so Cloudflare
  keeps none. Next.js's static files, under `/_next/static/`, are cached for a year, since their names
  change with their content.
- **Calls go through a feature's `api/`,** one file per endpoint, made with
  `@cantilevr/lume-api-client` as `platform/api/` configures it, with `LUME_API_URL`, each in the
  page's language (see `language.md`). The seller's call is the exception: its answer holds nothing in
  a language, and decides the page's, so it's asked in none. It's made once per request and shared by
  `app/i18n.ts`, the layout and the page, with React's `cache`. The seller's address is
  percent-encoded into each call's path, since Next.js has decoded it: `..%2Fx` would otherwise call
  another of the API's paths.
- **A page's calls wait for the seller:** they're asked in the page's language, which the seller
  decides (see `language.md`), so the seller's call, shared through React's `cache`, comes first.
- **Server Actions call the API too,** on the server, as a page does: the cart's, and `moreWines`, the
  catalogue's next wines as the buyer scrolls. The browser never calls the API. An action's
  arguments come from the browser, whatever their types say, so it reads them as a page reads its
  address. `moreWines` throws a failure, so `onRequestError` logs it and Sentry has it, as a page's;
  the browser shows its own message for it (see `pages/catalogue.md`). Without JavaScript, the
  cart's actions redirect, 303, to the page they were posted from (see `cart.md`).
- **A page loaded before a deploy** can post an action the new build doesn't know, by an id it no
  longer has. With JavaScript, the browser catches that failure and reloads the page, for the cart's
  actions and `moreWines` alike; without, the post shows the error page.
- **Nothing streams before the page is known:** no `loading.tsx` and no `Suspense` around the API's
  calls, so the status, a 404 or a 500, is decided before anything is sent.
- **The API's answers, as pages:**

  | Answer | Page |
  |---|---|
  | 404 `cellar.seller.not_found` | 404, the catalogue's not-found page, which the browser draws (see `pages/not-found.md`) |
  | 404 `cellar.wine.not_found`, on a wine | 404, "This wine is no longer in the catalogue", with a link to the catalogue, which the browser draws (see `pages/not-found.md`) |
  | 422 `request.invalid` on `after`, `paging.cursor.invalid` | The catalogue's first page: a redirect, 307, to the same address without `after`, keeping the filters |
  | No wines after `?after=`, a cursor past the last wine | The same redirect |
  | No answer, a 5xx, a 429 | 500, the error page, with "Try again", and the error in Sentry |

  A filter's value the seller's wines don't have isn't refused: it matches nothing, and the page shows
  "No wines match these filters." The cart's wines, read on the catalogue and a wine's page for the
  header's count alone, are the exception: any failure there, a refusal, a 5xx, a 429 or no answer,
  shows the page without a count (see `cart.md`). The error page is `error.tsx`, a Client Component, which can't set
  its status: Next.js answers 500. Its words come with it, through
  `NextIntlClientProvider`, in the root layout. When the root layout itself fails, `global-error.tsx`
  shows the same. Next.js answers a failure with a bare 500 document, and the browser draws the
  error page, so it needs JavaScript; so do the catalogue's and the wine's not-found pages (see
  `pages/not-found.md`).

- **The API's timeout,** for the server's calls, is 10 seconds: a buyer waiting longer has gone.
- **Photos** go through Next.js's image optimiser, `next/image`, since a seller's photo can be 5 MB
  and buyers are on phones. It fetches the original from `files.lumeserve.com` (its `remotePatterns`),
  and answers each size the page asks for, as WebP only (`images.formats: ['image/webp']`), with
  Next.js's own sizes: each photo as wide as the layout draws it, at the screen's density, through
  its `sizes`: a card's half a phone's width, or 256px from `md`; a wine's a phone's full width, or
  440px from `md`. One format, since
  Cloudflare's cache doesn't vary by `Accept`, and a cached AVIF could reach a browser without it. The
  catalogue's first 8 cards load their photo at once, the first screen and one more (two rows on a
  desktop, four on a phone); the rest load lazily, as the browser nears them.
- **Resized images are cached twice:** on the pod's disk, Next.js's own cache, lost on a restart, and
  at Cloudflare, whose cache rule for `/_next/image` (in `lume-infra`) keeps them for 30 days, as
  `minimumCacheTTL` says. A photo's key changes whenever it's replaced, so a cached size is never
  stale.
