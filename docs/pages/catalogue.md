# A seller's catalogue

`/{address}`: the seller's published wines, filtered by producer, region and grape. What a buyer
opens from the link the seller shares.

Made of `SiteHeader` (the seller's logo and name, the cart's count, the language), `SellerIntro` (the
name again as the page's title, and "Contact on WhatsApp"), `WineFilters`, a `CardGrid` of
`WineCard`s, "More wines", and `SiteFooter`.

## Calls

| Call | When |
|---|---|
| `GET /cellar/sellers/{address}`, `getSeller` | Every request: the header, the filters' values |
| `GET /cellar/sellers/{address}/wines?limit=24`, with the filters and `after`, `listWines` | Every request |

- **The filters** are a form in the address, `?producer=&region=&grape=`, each a select of the
  values the seller's published wines have (`SellerResponse.filters`), with "All" first. Without
  JavaScript, Apply sends the form; with it, a change applies at once. A value that isn't one of the
  seller's shows no wines, with "Clear filters".
- **"More wines"** is a link to the same address with `?after=` the page's cursor; it shows the
  next 24 wines on their own page, with "Back to the start" at its top. Without paging state in the
  browser, a page is always one link.
- **A card** shows the photo, the producer, the name and vintage, the region, and the cheapest
  format's price and size, "From 18,50 €, 750 ml" when there are several; it opens the wine.
- The order is the API's: producer, region, vintage, empty values last.
- The title is "{seller} · Wines" ("{seller} · Vinhos").

## States

| State | Shows |
|---|---|
| Wines | The grid |
| More to see | "More wines" under the grid |
| No published wines | `EmptyState`: "No wines here yet", "{seller} hasn't published any wines yet." |
| No wines match | `EmptyState`: "No wines match these filters.", with "Clear filters" |
| No photo | A bottle on a muted background |
| No WhatsApp | No "Contact on WhatsApp", no cart |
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
| `moreWines` | More wines | Mais vinhos |
| `backToStart` | Back to the start | Voltar ao início |
| `fromPrice` | From {price}, {size} | Desde {price}, {size} |
| `price` | {price}, {size} | {price}, {size} |
| `vatIncluded` | Prices include VAT. | Preços com IVA incluído. |
| `emptyTitle` | No wines here yet | Ainda sem vinhos |
| `emptyBody` | {seller} hasn't published any wines yet. | {seller} ainda não publicou vinhos. |
| `noMatch` | No wines match these filters. | Nenhum vinho corresponde a estes filtros. |
| `cart` | Cart | Carrinho |
| `madeWith` | Made with lume | Feito com lume |
| `contactMessage`, in the seller's language | Hello {seller}, I saw your wines on lume. | Olá {seller}, vi os vossos vinhos no lume. |
