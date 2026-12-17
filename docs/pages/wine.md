# A wine

`/{address}/{wineId}`: one published wine, its formats and prices, and adding them to the cart.

Made of `SiteHeader`, a link back to the catalogue, `Gallery`, the title (producer, name, vintage),
`FactList`, the tasting notes, an `OfferRow` per format, the technical sheet's link, "Ask on
WhatsApp", and `SiteFooter`.

## Calls

| Call | When |
|---|---|
| `GET /cellar/sellers/{address}`, `getSeller` | Every request |
| `GET /cellar/sellers/{address}/wines/{wineId}`, `getWine` | Every request |
| The cart's Server Action, `addToCart` | Add, on a format |
| `GET /cellar/sellers/{address}/wines?ids=`, `listWinesByIds` | When the cart holds something: the header's count of what's still offered |

- **The facts:** region, grapes and vintage, each only when set, and the alcohol, which every
  published wine has, as "13,5%" (see `language.md`); "NV" isn't shown, the vintage is left out.
- **A format,** `OfferRow`: its label and size ("Garrafeira, 750 ml", "Case of 6 x 750 ml"), its
  price, a `QuantityStepper` from 1, and Add. Add shows "Added" and the header's count goes up by
  the quantity. Under the formats, once: "Prices include VAT."
- **The technical sheet** opens the PDF in a new tab: "Technical sheet (PDF)".
- **"Ask on WhatsApp"** opens `wa.me` with "Olá {seller}, gostaria de perguntar sobre o {wine}.", in
  the seller's language, as the cart's message is; `{wine}` is the producer, the name and the vintage
  when there is one, as the title has them, with the name in the page's language, since a name is
  rarely translated. It's built in `wine`'s `ask.ts` (see `layout.md`).
- **"All wines"** and the not-found page's "See the catalogue" carry `?lang=` when the page isn't in
  the seller's main language (see `language.md`).
- A `wineId` that isn't a UUID answers 404 without calling the API.
- The title is "{producer} {name} {vintage} · {seller}". Its canonical address is
  `/{address}/{wineId}`, the id as the API answers it, in lowercase, with `?lang=` and its
  alternates for a seller with two languages (see `search.md`).
- It carries the wine as schema.org `Product`, an `Offer` per format, without availability (see
  `search.md`).
- A shared link's preview is the wine's full name, its region and cheapest format ("Douro · From
  €18.50, 750 ml"), and its photo, or the seller's logo; with neither, no image (see `search.md`).

## States

| State | Shows |
|---|---|
| [A wine](https://claude.ai/artifact/ACp8zsHfLyQ9AFe7f12HUs#shop-wine) | Everything it has |
| [No photo](https://claude.ai/artifact/ACp8zsHfLyQ9AFe7f12HUs#shop-wine-no-photo) | A bottle |
| [No notes, no sheet](https://claude.ai/artifact/ACp8zsHfLyQ9AFe7f12HUs#shop-wine-no-notes) | Those parts aren't there |
| [Added](https://claude.ai/artifact/ACp8zsHfLyQ9AFe7f12HUs#shop-wine-added) | "Added" beside Add, in a polite status, and the count |
| [Cart full](https://claude.ai/artifact/ACp8zsHfLyQ9AFe7f12HUs#shop-wine-full) | 50 lines: Add disabled, "Your cart is full: up to 50 different wines.", unless the format is already in the cart, which Add still adds to |
| [No longer published](https://claude.ai/artifact/ACp8zsHfLyQ9AFe7f12HUs#shop-wine-gone) | 404, "This wine is no longer in the catalogue.", with "See the catalogue" |
| [No WhatsApp](https://claude.ai/artifact/ACp8zsHfLyQ9AFe7f12HUs#shop-wine-no-whatsapp) | No Add, no "Ask on WhatsApp" |
| [One language](https://claude.ai/artifact/ACp8zsHfLyQ9AFe7f12HUs#shop-wine-one-language) | No language switch; the page in the seller's language, whatever was asked |

## Text

| Key | English | Portuguese |
|---|---|---|
| `backToCatalogue` | All wines | Todos os vinhos |
| `region` | Region | Região |
| `grapes` | Grapes | Castas |
| `vintage` | Vintage | Colheita |
| `alcohol` | Alcohol | Álcool |
| `notes` | Tasting notes | Notas de prova |
| `formats` | Formats | Formatos |
| `caseOf` | Case of {units} x {size} | Caixa de {units} x {size} |
| `quantity` | Quantity | Quantidade |
| `add` | Add to cart | Adicionar ao carrinho |
| `added` | Added | Adicionado |
| `cartFull` | Your cart is full: up to 50 different wines. | O carrinho está cheio: até 50 vinhos diferentes. |
| `vatIncluded` | Prices include VAT. | Preços com IVA incluído. |
| `sheet` | Technical sheet (PDF) | Ficha técnica (PDF) |
| `ask` | Ask on WhatsApp | Perguntar por WhatsApp |
| `askMessage`, in the seller's language | Hello {seller}, I'd like to ask about {wine}. | Olá {seller}, gostaria de perguntar sobre o {wine}. |
| `wineGone` | This wine is no longer in the catalogue. | Este vinho já não está no catálogo. |
| `seeCatalogue` | See the catalogue | Ver o catálogo |
