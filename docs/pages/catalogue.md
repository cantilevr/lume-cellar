# A seller's catalogue

`/{address}`: the seller's published wines, filtered by producer, region and grape. What a buyer
opens from the link the seller shares.

Made of `SiteHeader` (the seller's logo and name, the cart's count, the language switch when the seller has two), `SellerIntro` (the
name again as the page's title, and "Contact on WhatsApp"), `WineFilters`, a `CardGrid` of
`WineCard`s that loads more as the buyer scrolls, and `SiteFooter`.

## Calls

| Call | When |
|---|---|
| `GET /cellar/sellers/{address}`, `getSeller` | Every request: the header, the filters' values |
| `GET /cellar/sellers/{address}/wines?limit=24`, with the filters, `listWines` | Every request: the first 24 |
| The Server Action `moreWines`: `listWines` with the filters and `after` | Scrolling near the grid's end |

- **The filters** are a form in the address, `?producer=&region=&grape=`, each a select of the
  values the seller's published wines have (`SellerResponse.filters`), with "All" first. Without
  JavaScript, Apply sends the form; with it, a change applies at once. A value that isn't one of the
  seller's shows no wines, with "Clear filters".
- **Infinite scroll:** the page comes with the first 24 wines. `MoreWines`, a client component under
  the grid, watches its own place with an `IntersectionObserver`; 600px before it shows, it calls
  `moreWines`, which reads the next 24 from the API on the server, and appends them, until the API
  answers no cursor. One call at a time; a filter's change starts again from the first 24.
- **Back from a wine** returns to the same place: the wines loaded and the scroll are kept in
  `sessionStorage`, for the address, the filters and the language, and restored on the way back.
- **Without JavaScript,** and for search engines, `MoreWines` is a link, in `noscript`, to the same
  address with `?after=` the cursor: the next 24 on a page of their own. With JavaScript, the buyer
  never sees it.
- **A card** shows the photo, the producer, the name and vintage, and the region; no price, which the
  wine's page shows. It opens the wine.
- The order is the API's: producer, region, vintage, empty values last.
- The title is "{seller} · Wines" ("{seller} · Vinhos").

## States

| State | Shows |
|---|---|
| Wines | The grid |
| Loading more | A spinner under the grid, after 300 ms |
| Couldn't load more | Under the grid: "Couldn't load more wines.", with "Try again"; the wines loaded stay |
| No published wines | `EmptyState`: "No wines here yet", "{seller} hasn't published any wines yet." |
| No wines match | `EmptyState`: "No wines match these filters.", with "Clear filters" |
| No photo | A bottle on a muted background |
| No WhatsApp | No "Contact on WhatsApp", no cart |
| One language | No language switch; the page in the seller's language, whatever was asked |
| No logo | The seller's initials, as in Console |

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
| `cart` | Cart | Carrinho |
| `madeWith` | Made with lume | Feito com lume |
| `contactMessage`, in the seller's language | Hello {seller}, I saw your wines on lume. | Olá {seller}, vi os vossos vinhos no lume. |
