# Not found, and the error page

| Page | When | Status | Shows |
|---|---|---|---|
| [The catalogue's not found](https://claude.ai/artifact/ACp8zsHfLyQ9AFe7f12HUs#catalogue-not-found) | The address is no seller's, or the seller has Cellar off | 404 | "This catalogue doesn't exist", "Check the link you were sent." |
| [A wine not found](https://claude.ai/artifact/ACp8zsHfLyQ9AFe7f12HUs#shop-wine-gone) | The wine isn't published, isn't this seller's, or its id isn't a UUID | 404 | See `wine.md`: `[wineId]/not-found.tsx`, under the seller's header |
| [Not found](https://claude.ai/artifact/ACp8zsHfLyQ9AFe7f12HUs#page-not-found) | `/`, or any other address, `/%E0` included | 404 | "Page not found" |
| [The error page](https://claude.ai/artifact/ACp8zsHfLyQ9AFe7f12HUs#error) | The API doesn't answer, answers a 5xx or a 429 | 500, as `error.tsx` can't set another (see `patterns/rendering.md`) | "Something went wrong", "Try again in a moment.", with "Try again", which asks the server for the page again (Next.js's `retry()`) |

- Where each is caught is in `patterns/layout.md`: a missing seller in `[address]/not-found.tsx`, any
  other address in `app/not-found.tsx`.
- An address whose first segment's encoding isn't valid, `/%E0`, would get a 400 of Next.js's own;
  the proxy rewrites it to `/`, which has no page, so it's "Page not found".
- Each not-found page's `<title>` is its heading, and its `noindex` is Next.js's own, which it adds
  to every 404. `app/not-found.tsx` sets the title with `generateMetadata`; Next.js ignores the
  metadata of a not-found page below the root, so the catalogue's and the wine's render it through
  `ui/`'s `PageHead`, without its `noindex`.
- Every one is `noindex`, in the language `language.md`'s table picks; none has the seller's header,
  except the wine's, whose seller exists: it's in the page's language, one the seller has, under
  their whole header, with the language switch when they have two, which opens the same address in
  the other language.
- The catalogue's and the wine's need JavaScript: their 404 comes from a `notFound()` thrown while
  the page renders, which Next.js answers with its bare document, the status and `noindex` only, and
  the browser draws the page from it. `app/not-found.tsx`, for an address no route matches, is drawn
  on the server.
- A failure on the server reaches Sentry, with the request's id, from `instrumentation.ts`; the
  error page sends only an error thrown in the browser, with the id of the request that loaded the
  page, so each failure is sent once (see `conventions.md`, Running). The not-found pages send nothing.
- The error page's `<title>` is its heading, and its `noindex` is `ui/`'s `PageHead`, since a Client
  Component can't export metadata. It needs JavaScript: on a failure, Next.js answers 500 with a
  bare document, and the browser draws the page. When the root layout itself fails,
  `global-error.tsx` has no request to read, and is in the browser's languages, chosen as
  `Accept-Language` is.

| Key | English | Portuguese |
|---|---|---|
| `catalogueNotFound` | This catalogue doesn't exist | Este catálogo não existe |
| `checkLink` | Check the link you were sent. | Confirme o link que recebeu. |
| `pageNotFound` | Page not found | Página não encontrada |
| `errorTitle` | Something went wrong | Algo correu mal |
| `errorBody` | Try again in a moment. | Tente de novo daqui a pouco. |
| `tryAgain` | Try again | Tentar de novo |
