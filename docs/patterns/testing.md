# Testing

| Kind | Owns |
|---|---|
| A component's test, Vitest and Testing Library | Its states: a card without a photo, a wine without a vintage, a stepper at 99; Add's "Added", none for an Add that changed nothing, and `cartFailed` when its action fails, until the next try; `MoreWines` with its action given by the test and `test/intersection.ts`'s `IntersectionObserver`, which the test tells when the grid's end is near: the next wines appended, one call at a time, the spinner after 300 ms, a failure and "Try again"; back to the same place, with the Navigation API stubbed: the place kept on leaving, one for each entry, those no longer in the history dropped, restored and scrolled to on the same entry, once, under StrictMode too, and ignored on another entry, for other filters or without the API |
| The cart's logic, Vitest | Reading the cookie strictly, adding, merging, the limits, dropping what's gone, an Add that changes nothing rendering the page again, an action throwing when the API fails, the message, the `wa.me` link |
| A page's test, Vitest with MSW answering as the API | What it shows for each answer: the 404s, the 500, the redirects, the filters, more wines through `moreWines`, `?after=` ignored, the canonical address and its alternates, the link preview's tags, and no image where there's none to draw, a wine's structured data, with and without a photo, and `<` escaped, a format's `cartFailed` in each language when its Add can't read the API, the cart's lines in the order added at today's prices, gone lines left out, its total, its empty state, empty or all gone, its 307 for a seller without WhatsApp, keeping `?lang=`, and its title and `noindex`, the page's language from the language asked and the seller's, the language switch and the links' `?lang=`, the header's cart: its count of what's still offered, none at 0, "99+" above 99, its name and `?lang=`, none for a seller without WhatsApp, and no count, logged and in Sentry, when the cart's wines fail, but on the cart's page, which throws it |
| The preview images, Vitest with MSW answering as the API and as `files.lumeserve.com` | A 1200 × 630 PNG from a JPEG, PNG or WebP photo, or from the logo, fitted whole on the muted background, read back with `sharp`; the background alone for a photo that can't be fetched or read, with its error line and its event in Sentry; the 404s |
| The sitemaps and `robots.txt`, Vitest with MSW answering as the API | Each route's `GET`, called as a request would: a seller's sitemap with one language and with two, its alternates, across the API's pages, its 50,000 addresses and its 404; the index across pages, one with none, and its 50,000 sitemaps; `robots.txt`'s rules |
| Accessibility | No `axe` violations, one check per page in its main state, in Playwright with `@axe-core/playwright`, against the built app, so the browser applies the page's CSS |
| The proxy and the logs, Vitest | The language asked, from `?lang=`, the cookie and `Accept-Language`, and the headers it passes the page; `choose=1`'s 307 without it, and the `lume_lang` cookie it sets, with its attributes, or doesn't for a `?lang=` naming neither language; the address's redirect to its normal form, and the rewrite of one it can't decode; its log line for a page, none for `/_health`, and none for static files and images, which its matcher keeps out (`unstable_doesMiddlewareMatch`); the request's id passed on; `onRequestError`'s line; a DSN that isn't one, which leaves Sentry off and says so |
| Failures, Playwright, against the built app | Through `/_fail`, turned on by `LUME_TEST_FAILURES=1`, failing on the server or, with `?in=browser`, in the browser: the error page, its status and its control's height; and Sentry's events, sent to a local collector, `e2e/sentry-collector.ts`, given as the DSN: the environment, the release, the request's id, no cookie or header, one event per failure, and nothing sent that carries the IP or asks Sentry to infer it |
| Headers, Playwright, against the built app | The security headers on a page and on `/_health`, the nonce new on each request and on every script the server writes (a script loaded later, as Sentry's, is trusted through `'strict-dynamic'`), and no CSP violation in the browser; the policy's own text in Vitest |
| End to end, Playwright, against the API's image and a seeded seller | A catalogue opens, a filter applies, scrolling loads the 25th wine, back from it shows it where it was and "All wines" the first 24, a wine opens from it, and answers 404 once it's unpublished, a wine goes into the cart and the cart's link names it. In `wine.spec.ts`: Add puts the stepper's quantity in `lume_cart`, with its path, 30 days and its flags, says "Added" for 3 seconds, keeps the quantity, and a second Add adds to the line; an Add on a wine unpublished since the page loaded writes nothing and shows its not-found page. In `cart.spec.ts`: a wine added on its page puts its quantity in the header's count, without a reload, and the header's link opens the cart; above 99, the header's badge and name say "99+", with no axe violations; a wine added on its page is the cart's line, with its prices and total, and its link opens the wine; the cart's title and `noindex`; the empty cart's "See the wines"; no axe violations, with a line and empty. In `language.spec.ts`: a seller's page in the language the browser, the cookie or `?lang=` asks, or the seller's own; `?lang=`'s 307; the switch, which takes a two-language seller to English, keeps it in the cookie, and keeps it in the links, and isn't there for a seller with one language; the canonical address and its alternates, absolute from `SITE_URL`, which Playwright gives as the app's own address; the pages without a seller in the language asked. In `sitemaps.spec.ts`: a seller's sitemap names the catalogue and the published wines alone, absolute from `SITE_URL`; the index, read once, keeps its sellers, so a seller who then publishes isn't in it; `robots.txt` names the index. In `previews.spec.ts`: the catalogue's and a wine's `og:` tags in their HTML, with no image, since the seeded seller has no logo and its wines no photo |

A page's test renders it as a request would: `next/headers` mocked with the request's headers,
`app/i18n.ts`'s config for its language and messages, then its layout and page, awaited, inside
`NextIntlClientProvider`, through `test/app/request.tsx`, which also answers next-intl's server
entry from that config; `test/api.ts` answers as the API, with MSW, and fails a test whose call it
doesn't answer. The timeout's test takes the client's settings from `platform/api/`, with its
retries, under fake timers.

The end-to-end tests run against the API's image, as Console's do: `e2e/compose.yaml`, its own
project, `lume-cellar-e2e`, runs the latest version `e2e/api-version.sh` finds in GHCR, with
Postgres, and Mailpit for its email, and Playwright gives it to the app as `LUME_API_URL`. No test
reads or writes a file, so there is no storage: the API's files settings point nowhere. No agent
connects either: the API's OAuth settings are only there for it to start. An address no seller
has claimed is a 404 `cellar.seller.not_found`, so `/quinta-x` shows the catalogue's not-found
page, which the not-found tests open.

A test that needs a seller asks for the `seller` fixture, `e2e/support/seed.ts`, which seeds one of
its own through the API: `lume-cli`'s `lume invite` with the test admin key gives an owner an
account with Cellar on; their sign-in link, read from Mailpit, opens a session; and with it the
fixture calls the API as Console does, claiming an address, `e2e-` and a random suffix, and giving
the seller WhatsApp, the catalogue's main state, then adding, publishing and unpublishing the wines
the test asks for, and changing the seller's languages, Portuguese alone until a test asks for
others. Its wines have no photo: the image optimiser fetches only from
`files.lumeserve.com`, which the tests don't reach.

Test data is built with builders, as in Console: in the end-to-end tests, the fixture's `addWine`
builds a wine complete enough to publish, the test naming only what it checks.
