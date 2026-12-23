# A wine

`/{address}/{wineId}`: one published wine, its formats and prices, and adding them to the cart.

Made of `SiteHeader`, a link back to the catalogue, `Gallery`, the title (producer, name, vintage),
`FactList`, the tasting notes, an `OfferRow` per format, the technical sheet's link, "Ask on
WhatsApp", and `SiteFooter`.

## Calls

| Call | When |
|---|---|
| `GET /cellar/sellers/{address}`, `getSeller` | Every request |
| `GET /cellar/sellers/{address}/wines/{wineId}`, `getWine` | Every request; once more in the seller's main language when the page's differs and the seller has WhatsApp, for "Ask on WhatsApp" |
| The cart's Server Action, `addToCart` | Add, on a format; it loads the seller again with `getSeller`, and reads the cart's wines and this one with `listWinesByIds` (see `patterns/cart.md`) |
| `GET /cellar/sellers/{address}/wines?ids=`, `listWinesByIds` | When the cart holds something and the seller has WhatsApp: the header's count of what's still offered, from the shop's layout, and whether the cart is full, from the page, in the same call. A failure shows no count, and Add as for a cart with room |

- **The facts:** region, grapes and vintage, each only when set, and the alcohol, which every
  published wine has, as "13,5%" (see `language.md`); "NV" isn't shown, the vintage is left out.
- **A format,** `OfferRow`: its size ("750 ml", "1,5 l", "Case of 6 x 750 ml"), its price, a
  `QuantityStepper` from 1, and Add. A format has no label and no id: a wine's formats are told apart
  by their size and units, and Add names its format by the wine, the size and the units. The stepper
  is a number, 1 to 99, which minus and plus change, the plus disabled at 99. Add is disabled while it
  adds, so one press adds once. Add shows "Added", in a polite status, for 3 seconds, and the header's
  count goes up by the quantity, a line's quantity going up to 99 at most. The page doesn't reload,
  and the stepper keeps the quantity it had. An Add that changes nothing, as one to a line already
  at 99, shows no "Added" (see `patterns/cart.md`). With 20 lines still offered, Add is disabled on
  the formats not in the cart, and "Your cart is full: up to 20 different wines." shows once, under
  "Prices include VAT."; a format in the cart still adds. The route gives the page the full cart's
  formats, from `cart`'s `getFullCart`, or none for a cart with room. For a seller without WhatsApp,
  a format is its size and price alone. Under the formats, once: "Prices include VAT." Add is
  `wine`'s `AddToCart`, given `cart`'s `addToCart`, bound to the seller's address, by the route, as
  the catalogue's route gives it `moreWines`: `cart` imports `wine`, so `wine` can't import it.
- **The technical sheet** opens the PDF in a new tab: "Technical sheet (PDF)".
- **"Ask on WhatsApp"** opens `wa.me` with "Olá {seller}, gostaria de perguntar sobre o {wine}.", in
  the seller's language, as the cart's message is, names included; `{wine}` is the producer, the name
  and the vintage when there is one, as the title has them, from the wine read in the seller's main
  language; a wine that read doesn't find, unpublished in between, is a 404, as the page's own read
  would be (No longer published). It's
  built in `wine`'s `ask.ts` (see `layout.md`).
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
| [Cart full](https://claude.ai/artifact/ACp8zsHfLyQ9AFe7f12HUs#shop-wine-full) | 20 lines: Add disabled, "Your cart is full: up to 20 different wines.", unless the format is already in the cart, which Add still adds to |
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
| `cartFull` | Your cart is full: up to 20 different wines. | O carrinho está cheio: até 20 vinhos diferentes. |
| `cartFailed` | Couldn't update the cart. Try again. | Não foi possível atualizar o carrinho. Tente novamente. |
| `vatIncluded` | Prices include VAT. | Preços com IVA incluído. |
| `sheet` | Technical sheet (PDF) | Ficha técnica (PDF) |
| `ask` | Ask on WhatsApp | Perguntar por WhatsApp |
| `askMessage`, in the seller's language | Hello {seller}, I'd like to ask about {wine}. | Olá {seller}, gostaria de perguntar sobre o {wine}. |
| `wineGone` | This wine is no longer in the catalogue. | Este vinho já não está no catálogo. |
| `seeCatalogue` | See the catalogue | Ver o catálogo |
