# The cart

`/{address}/cart`: what the buyer has picked from this seller, and sending it on WhatsApp. How the
cart works is in `patterns/cart.md`. It isn't indexed.

Made of `SiteHeader`, the title, a `Notice` when lines are no longer offered, a `CartLine` per line,
the total, "Send on WhatsApp", "Empty the cart", and `SiteFooter`.

## Calls

| Call | When |
|---|---|
| `GET /cellar/sellers/{address}`, `getSeller` | Every request |
| `GET /cellar/sellers/{address}/wines?ids=`, `listWinesByIds`, the cart's wines | Every request, shared with the header's count through React's `cache`; once more in the seller's language when the page's differs, for the message |
| The cart's Server Actions: `changeQuantity`, `removeLine`, `emptyCart` | The stepper, Remove, Empty; `changeQuantity` and `removeLine` read the cart's wines with `listWinesByIds` first, and load the seller again with `getSeller`; `emptyCart` calls nothing (see `patterns/cart.md`) |

- **A line,** `CartLine`: the photo, the wine, the format, a `QuantityStepper`, the quantity and the
  format's price ("6 × 18,50 €"), the line's price (quantity times the format's price), and Remove.
  The photo and the wine's name link to the wine's page.
- **The lines** are in the order they were added; adding to a line keeps its place.
- **The total** is the lines' sum, "Total 153,00 €", with "VAT included. The seller confirms prices
  and availability."
- **"Send on WhatsApp"** opens the message (see `patterns/cart.md`). A line whose wine or format is
  gone is left out, so the message names only what's offered. It's disabled while a change to the
  cart is on its way to the server, until the page renders again with it (see `patterns/cart.md`).
- **The stepper** is the cart's `changeQuantity`: a number, 1 to 99, which
  minus and plus change, the minus disabled at 1. Minus and plus send the line's new quantity at
  once, one less or one more than the number typed when it's a quantity, or else than the line's
  own, and are disabled by that same number; a number typed is sent on Enter or on leaving the
  field, not as it's typed, when it's a quantity, 1 to 99, other than the line's. The number shows
  at once, and the line's price, the total and the header's count follow when the page renders
  again; a change that fails or changes nothing shows the line's own quantity again. Something typed
  that isn't a quantity, as an emptied field, isn't sent, and leaving the field shows the line's own
  quantity again. When the API can't be read, the line says `cartFailed` under its stepper, until
  the next try, which empties it while it's sent.
- **Remove** takes the line away, beside the stepper, a ghost button with lucide's `Trash2`. While
  it's sent, it's disabled and the line stays, until the page renders again without it; the line's
  price, the total and the header's count follow then. When the API can't be read, it says
  `cartFailed` under itself, apart from the stepper's, until the next try, which empties it while
  it's sent. A Remove of a line another tab removed changes nothing, and the page renders again
  without it.
- **"Empty the cart"** asks nothing: it's a form, and the cart is a few taps to rebuild. A ghost
  button the summary's width, under Send; it empties this seller's cart, calling nothing, and the
  page renders again as the empty cart. Disabled while it's sent; when the server never answers, it
  says `cartFailed` under itself, until the next try.
- The title is "Cart · {seller}", "Carrinho · {seller}" in Portuguese.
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
| `unitPrice`, a line's quantity and format's price | {quantity} × {price} | {quantity} × {price} |
| `remove` | Remove | Remover |
| `cartFailed`, as a wine's page has it | Couldn't update the cart. Try again. | Não foi possível atualizar o carrinho. Tente novamente. |
| `total` | Total {price} | Total {price} |
| `totalNote` | VAT included. The seller confirms prices and availability. | IVA incluído. O vendedor confirma os preços e a disponibilidade. |
| `send` | Send on WhatsApp | Enviar por WhatsApp |
| `empty` | Empty the cart | Esvaziar o carrinho |
| `emptyTitle` | Your cart is empty | O carrinho está vazio |
| `emptyBody` | Add wines from the catalogue. | Adicione vinhos do catálogo. |
| `seeWines` | See the wines | Ver os vinhos |
| `dropped` | Some wines are no longer available and were removed from your cart. | Alguns vinhos já não estão disponíveis e foram retirados do carrinho. |
| `messageIntro`, in the seller's language | Hello {seller}, I'd like to order: | Olá {seller}, gostaria de encomendar: |
