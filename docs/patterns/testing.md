# Testing

| Kind | Owns |
|---|---|
| A component's test, Vitest and Testing Library | Its states: a card without a photo, a wine without a vintage, a stepper at 99 |
| The cart's logic, Vitest | Adding, merging, the limits, dropping what's gone, the message, the `wa.me` link |
| A page's test, Vitest with MSW answering as the API | What it shows for each answer: the 404s, the 500, the redirects, the filters, the language from the address, the cookie and the header |
| Accessibility | No `axe` violations, one check per page in its main state, in Playwright with `@axe-core/playwright`, against the built app, so the browser applies the page's CSS |
| Logs, Vitest | The proxy's line for a page, none for `/_health`, and none for static files and images, which its matcher keeps out (`unstable_doesMiddlewareMatch`); the request's id passed on; `onRequestError`'s line; a DSN that isn't one, which leaves Sentry off and says so |
| Failures, Playwright, against the built app | Through `/_fail`, turned on by `LUME_TEST_FAILURES=1`, failing on the server or, with `?in=browser`, in the browser: the error page, its status and its control's height; and Sentry's events, sent to a local collector, `e2e/sentry-collector.ts`, given as the DSN: the environment, the release, the request's id, no cookie or header, one event per failure, and nothing sent that carries the IP or asks Sentry to infer it |
| Headers, Playwright, against the built app | The security headers on a page and on `/_health`, the nonce new on each request and on every script the server writes (a script loaded later, as Sentry's, is trusted through `'strict-dynamic'`), and no CSP violation in the browser; the policy's own text in Vitest |
| End to end, Playwright, against the API's image and a seeded seller | A catalogue opens, a filter applies, a wine opens, a wine goes into the cart and the cart's link names it; and without JavaScript, the filter and the cart still work |

A page's test renders it as a request would: `next/headers` mocked with the request's headers,
`app/i18n.ts`'s config for its language and messages, then its layout and page, awaited, inside
`NextIntlClientProvider`; `test/api.ts` answers as the API, with MSW, and fails a test whose call it
doesn't answer. The timeout's test takes the client's settings from `platform/api/`, with its
retries, under fake timers.

Until the end-to-end tests run against the API's image, Playwright's API is `e2e/api-stub.ts`,
given as `LUME_API_URL`: it answers one seller, `casa-ferreira`, and its three wines, whose
catalogue the accessibility check opens, and every other seller 404 `cellar.seller.not_found`, so
that address shows the catalogue's not-found page, which the not-found tests open. Its wines have no
photo: the image optimiser would fetch it from `files.lumeserve.com`, which the tests don't reach.

Test data is built with builders, as in Console; the end-to-end tests seed the seller through the API
with `lume-cli`'s admin client and Console's own calls, as Console's tests do.
