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
  N->>API: GET /cellar/sellers/quinta-x, Accept-Language pt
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
- **Calls go through `src/api/`,** one file per endpoint, made with `@cantilevr/lume-api-client`
  configured with `LUME_API_URL` and the request's language (see `language.md`). The seller's call is
  made once per request and shared by the layout and the page, with React's `cache`.
- **The calls of a page start together:** the seller and its wines, in parallel.
- **Server Actions call the API too,** on the server, as a page does: the cart's, and `moreWines`, the
  catalogue's next wines as the buyer scrolls. The browser never calls the API.
- **The API's answers, as pages:**

  | Answer | Page |
  |---|---|
  | 404 `cellar.seller.not_found` | 404, the catalogue's not-found page |
  | 404 `cellar.wine.not_found`, on a wine | 404, "This wine is no longer in the catalogue", with a link to the catalogue |
  | 400 on a cursor or a filter | The catalogue without them: a redirect to its plain address |
  | No answer, a 5xx, a 429 | 503, the error page, with "Try again", and the error in Sentry |

- **The API's timeout,** for the server's calls, is 10 seconds: a buyer waiting longer has gone.
- **Photos** go through Next.js's image optimiser, `next/image`, since a seller's photo can be 5 MB
  and buyers are on phones. It fetches the original from `files.lumeserve.com` (its `remotePatterns`),
  and answers each size the page asks for, as WebP or AVIF: a card's at most 480px wide, a wine's at
  most 1080px, each at the screen's density. Images below the first screen load lazily.
- **Resized images are cached twice:** on the pod's disk, Next.js's own cache, lost on a restart, and
  at Cloudflare, whose cache rule for `/_next/image` (in `lume-infra`) keeps them for 30 days, as
  `minimumCacheTTL` says. A photo's key changes whenever it's replaced, so a cached size is never
  stale.
