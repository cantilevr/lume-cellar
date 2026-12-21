# A seller's catalogue

`/{address}`: the seller's published wines, filtered by producer, region and grape. What a buyer
opens from the link the seller shares.

Made of `SiteHeader` (the seller's logo and name, the cart's count, the language switch when the seller has two), `SellerIntro` (the
name again as the page's title, and "Contact on WhatsApp"), `WineFilters`, `MoreWines`, a `CardGrid`
of `WineCard`s that loads more as the buyer scrolls, and `SiteFooter`.

## Calls

| Call | When |
|---|---|
| `GET /cellar/sellers/{address}`, `getSeller` | Every request: the header, the filters' values |
| `GET /cellar/sellers/{address}/wines?limit=24`, with the filters, `listWines` | Every request: the first 24, or on `?after=` the 24 after the cursor |
| The Server Action `moreWines`: `listWines` with the filters and `after` | Scrolling near the grid's end |
| `GET /cellar/sellers/{address}/wines?ids=`, `listWinesByIds` | When the cart holds something and the seller has WhatsApp: the header's count of what's still offered, from the shop's layout. A failure shows no count |

- **The filters** are a form in the address, `?producer=&region=&grape=`, each a select of the
  values the seller's published wines have (`SellerResponse.filters`), with "All" first, which
  sends an empty value, read as none; a repeated parameter counts once, its first value. The form
  keeps `?lang=` when the page isn't in the seller's main language. Without JavaScript, Apply sends
  the form; with JavaScript, Apply isn't there (it's in `noscript`) and a change applies at once,
  through Next.js's `Form`, a client-side navigation that keeps the scroll. While a filter is set,
  "Clear filters" sits beside the selects, a link to the catalogue without filters. A value that
  isn't one of the seller's shows in its select, selected, and shows no wines, with "Clear filters".
  A seller with no published wines (none has a producer, which publishing requires) has no filters,
  and says "No wines here yet" whatever the address's filters. So does a page with no filter set
  whose wines' call answers none, as when the last wine is unpublished between the seller's call and
  the wines'.
- **Infinite scroll:** the page comes with the first 24 wines. `MoreWines`, a Client Component,
  renders the grid: the page's 24 cards, drawn on the server and passed as its children, then the
  ones it appends, in one list. Under it, `ui/`'s `LoadMore` watches its own place with an
  `IntersectionObserver`; 600px before it shows, `MoreWines` calls `moreWines`, which reads the next
  24 from the API on the server, and appends them, and calls again while the grid's end is still
  that near (once the new cards are in, `LoadMore` watches the end's new place afresh, and calls
  again only when it reports it near), until the API answers no cursor. One call at a time; a
  filter's change starts again from the first 24 (the page keys `MoreWines` by the filters). A call
  that takes 300 ms shows the spinner, its label in a `status` region; a quicker one shows none.
  "Try again" keeps focus at the grid's end. `MoreWines`'s words come as props from the page, as
  `FilterBar`'s do.
- **`moreWines(address, filters, language, after)`**, passed to `MoreWines` by the page, answers
  data, not markup: `{ wines, next }`, each wine what a card shows, `{ id, producer, name, vintage,
  region, photoUrl }`, and `next` the API's cursor, or none at the end. `MoreWines` renders each as a
  `WineCard`, a Client Component, its photo loaded lazily. Its arguments come from the browser, so
  it reads the filters as the page does, and refuses a language that's neither `pt` nor `en`. A
  refusal or no answer is thrown, so it's logged and in Sentry as a page's failure is, and
  `MoreWines` shows "Couldn't load more wines.", as it does when the call itself fails; "Try again"
  calls again with the same cursor.
- **Back from a wine** returns to the same place. As the buyer leaves the catalogue (when
  `MoreWines` unmounts, as on the client-side navigation to a wine, while the page is still in the
  document), `MoreWines` keeps in `sessionStorage`, under
  `lume.catalogue:{address}:{language}:{the filters' query string}`, its place for the history entry
  it was on, by the entry's key from the Navigation API (`navigation.currentEntry.key`):
  `{ wines, next, scrollY }`, the wines it appended, the cursor and where the page was. One place for
  each entry, so a later visit with the same filters doesn't lose an earlier one's; a place whose
  entry is no longer in the history (`navigation.entries()`) is dropped whenever the places are written. A back,
  or a forward, to an entry has the same key, and any other arrival a new one: on mount,
  `MoreWines` takes the current entry's place out of storage, renders its wines after the first 24,
  scrolls there, and loads on from its cursor; without one, it starts again from the first 24. A
  back inside the app shows the place before the first paint; a back that loads the page afresh, as
  after a reload of the wine, shows the first 24, then the place once the page hydrates. Taken out,
  a place is used once, so a reload starts again. In a browser without the Navigation API, nothing
  is kept and every arrival starts again.
- **Without JavaScript,** and for search engines, `MoreWines` is a link, in `noscript`, to the same
  address with `?after=` the cursor, keeping the filters and `?lang=`: the next 24 on a page of their
  own, the whole catalogue with the same title, which says `noindex, follow` (see `search.md`), and
  has "More wines" again while there are more. With JavaScript, the buyer never sees it, and the
  page loads more from there as the first does. A cursor the API refuses, or one past the last wine,
  as when wines were unpublished since the link was made, redirects, 307, to the first page: the same
  address without `after`, keeping the filters and `?lang=`.
- **Links** to the wines carry `?lang=` when the page isn't in the seller's main language (see
  `language.md`).
- **A card** shows the photo, the producer, the name and vintage, and the region; no price, which the
  wine's page shows. It opens the wine.
- The order is the API's: producer, region, vintage, empty values last.
- The title is "{seller} · Wines" ("{seller} · Vinhos"). Its canonical address is `/{address}`, with
  `?lang=` and its alternates for a seller with two languages, never the filters or `?after=` (see
  `search.md`).
- A shared link's preview is the seller's name, "Wines from {seller}", and the seller's logo; with no
  logo, no image (see `search.md`).

## States

| State | Shows |
|---|---|
| [Wines](https://claude.ai/artifact/ACp8zsHfLyQ9AFe7f12HUs#catalogue) | The grid |
| [Loading more](https://claude.ai/artifact/ACp8zsHfLyQ9AFe7f12HUs#catalogue-loading-more) | A spinner under the grid, after 300 ms |
| [Couldn't load more](https://claude.ai/artifact/ACp8zsHfLyQ9AFe7f12HUs#catalogue-load-more-failed) | Under the grid: "Couldn't load more wines.", with "Try again"; the wines loaded stay |
| [No published wines](https://claude.ai/artifact/ACp8zsHfLyQ9AFe7f12HUs#catalogue-none) | `EmptyState`: "No wines here yet", "{seller} hasn't published any wines yet."; no filters |
| [No wines match](https://claude.ai/artifact/ACp8zsHfLyQ9AFe7f12HUs#catalogue-no-match) | `EmptyState`, with lucide's `SearchX`: "No wines match these filters.", with "Clear filters"; the filters stay, with their own "Clear filters" |
| [No photo](https://claude.ai/artifact/ACp8zsHfLyQ9AFe7f12HUs#catalogue-no-photo) | A bottle on a muted background |
| [No WhatsApp](https://claude.ai/artifact/ACp8zsHfLyQ9AFe7f12HUs#catalogue-no-whatsapp) | No "Contact on WhatsApp", no cart |
| [One language](https://claude.ai/artifact/ACp8zsHfLyQ9AFe7f12HUs#catalogue-one-language) | No language switch; the page in the seller's language, whatever was asked |
| [No logo](https://claude.ai/artifact/ACp8zsHfLyQ9AFe7f12HUs#catalogue-no-logo) | The seller's initials, as in Console |

## Text

| Key | English | Portuguese |
|---|---|---|
| `wines` | Wines | Vinhos |
| `contact` | Contact on WhatsApp | Contactar por WhatsApp |
| `producer` | Producer | Produtor |
| `region` | Region | Região |
| `grape` | Grape | Casta |
| `all` | All | Todos |
| `apply` | Apply | Aplicar |
| `clearFilters` | Clear filters | Limpar filtros |
| `moreWines`, without JavaScript | More wines | Mais vinhos |
| `loadingMore`, the spinner's label | Loading more wines | A carregar mais vinhos |
| `loadMoreFailed` | Couldn't load more wines. | Não foi possível carregar mais vinhos. |
| `tryAgain` | Try again | Tentar de novo |
| `emptyTitle` | No wines here yet | Ainda sem vinhos |
| `emptyBody` | {seller} hasn't published any wines yet. | {seller} ainda não publicou vinhos. |
| `noMatch` | No wines match these filters. | Nenhum vinho corresponde a estes filtros. |
| `contactMessage`, in the seller's language | Hello {seller}, I saw your wines on lume. | Olá {seller}, vi os vossos vinhos no lume. |
