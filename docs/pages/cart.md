# The cart

`/{address}/cart`: what the buyer has picked from this seller, and sending it on WhatsApp. How the
cart works is in `patterns/cart.md`. It isn't indexed.

Made of `SiteHeader`, the title, a `CartLine` per line, the total, "Send on WhatsApp", "Empty the
cart", and `SiteFooter`.

## Calls

| Call | When |
|---|---|
| `GET /cellar/sellers/{address}`, `getSeller` | Every request |
| `GET /cellar/sellers/{address}/wines?ids=`, `listWinesByIds`, the cart's wines | Every request, shared with the header's count through React's `cache`; once more in the seller's language when the page's differs, for the message |
| The cart's Server Actions: `changeQuantity`, `removeLine`, `emptyCart` | The stepper, Remove, Empty; `changeQuantity` and `removeLine` read the cart's wines with `listWinesByIds` first, and each loads the seller again with `getSeller` (see `patterns/cart.md`) |

- **A line,** `CartLine`: the photo, the wine, the format, a `QuantityStepper`, the quantity and the
  format's price ("6 × 18,50 €"), the line's price (quantity times the format's price), and Remove.
  The photo and the wine's name link to the wine's page.
- **The lines** are in the order they were added; adding to a line keeps its place.
- **The total** is the lines' sum, "Total 153,00 €", with "VAT included. The seller confirms prices
  and availability."
- **"Send on WhatsApp"** opens the message (see `patterns/cart.md`). A line whose wine or format is
  gone is left out, so the message names only what's offered.
- **The stepper and Remove** are the cart's Server Actions. The stepper is a number, 1 to 99: its minus
  and plus are buttons sending the line's new quantity, so they work without JavaScript, the minus
  disabled at 1; a number typed is sent on a change with JavaScript, and by "Update", in `noscript`,
  without. Remove takes the line away. Without JavaScript, each redirects, 303, to the cart again.
- "Empty the cart" asks nothing: it's a form, and the cart is a few taps to rebuild.
- The title is "Cart · {seller}".
- **A seller with no WhatsApp contact** has no cart: the address redirects, 307, to the catalogue,
  keeping `?lang=`.

## States

| State | Shows |
|---|---|
| [Lines](https://claude.ai/artifact/ACp8zsHfLyQ9AFe7f12HUs#cart) | The lines, the total, Send, Empty |
| [Empty](https://claude.ai/artifact/ACp8zsHfLyQ9AFe7f12HUs#cart-empty) | `EmptyState`: "Your cart is empty", "Add wines from the catalogue.", with "See the wines" |
| [Some dropped](https://claude.ai/artifact/ACp8zsHfLyQ9AFe7f12HUs#cart-dropped) | A notice above the lines: "Some wines are no longer available and were removed from your cart.", until the next change to the cart |
| [All gone](https://claude.ai/artifact/ACp8zsHfLyQ9AFe7f12HUs#cart-all-gone) | Every line gone: the empty state, with the notice above it; no total, no Send |
| [One language](https://claude.ai/artifact/ACp8zsHfLyQ9AFe7f12HUs#cart-one-language) | No language switch; the page in the seller's language, whatever was asked |

## Text

| Key | English | Portuguese |
|---|---|---|
| `cartTitle` | Your cart | O seu carrinho |
| `quantity` | Quantity | Quantidade |
| `update`, without JavaScript | Update | Atualizar |
| `unitPrice`, a line's quantity and format's price | {quantity} × {price} | {quantity} × {price} |
| `remove` | Remove | Remover |
| `total` | Total {price} | Total {price} |
| `totalNote` | VAT included. The seller confirms prices and availability. | IVA incluído. O vendedor confirma os preços e a disponibilidade. |
| `send` | Send on WhatsApp | Enviar por WhatsApp |
| `empty` | Empty the cart | Esvaziar o carrinho |
| `emptyTitle` | Your cart is empty | O carrinho está vazio |
| `emptyBody` | Add wines from the catalogue. | Adicione vinhos do catálogo. |
| `seeWines` | See the wines | Ver os vinhos |
| `dropped` | Some wines are no longer available and were removed from your cart. | Alguns vinhos já não estão disponíveis e foram retirados do carrinho. |
| `messageIntro`, in the seller's language | Hello {seller}, I'd like to order: | Olá {seller}, gostaria de encomendar: |
