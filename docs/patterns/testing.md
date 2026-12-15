# Testing

| Kind | Owns |
|---|---|
| A component's test, Vitest and Testing Library | Its states: a card without a photo, a wine without a vintage, a stepper at 99 |
| The cart's logic, Vitest | Adding, merging, the limits, dropping what's gone, the message, the `wa.me` link |
| A page's test, Vitest with MSW answering as the API | What it shows for each answer: the 404s, the 500, the redirects, the filters, the language from the address, the cookie and the header |
| Accessibility | No `axe` violations, one check per page in its main state, in Playwright with `@axe-core/playwright`, against the built app, so the browser applies the page's CSS |
| Headers, Playwright, against the built app | The security headers on a page and on `/_health`, the nonce new on each request and on every script, and no CSP violation in the browser; the policy's own text in Vitest |
| End to end, Playwright, against the API's image and a seeded seller | A catalogue opens, a filter applies, a wine opens, a wine goes into the cart and the cart's link names it; and without JavaScript, the filter and the cart still work |

Test data is built with builders, as in Console; the end-to-end tests seed the seller through the API
with `lume-cli`'s admin client and Console's own calls, as Console's tests do.
