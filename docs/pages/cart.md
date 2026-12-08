# The cart

`/{address}/cart`: what the buyer has picked from this seller, and sending it on WhatsApp. How the
cart works is in `patterns/cart.md`. It isn't indexed.

Made of `SiteHeader`, the title, a `CartLine` per line, the total, "Send on WhatsApp", "Empty the
cart", and `SiteFooter`.

## Calls

| Call | When |
|---|---|
| `GET /cellar/sellers/{address}`, `getSeller` | Every request |
| `GET /cellar/sellers/{address}/wines?ids=`, `listWinesByIds`, the cart's wines | Every request; once more in the seller's language when the page's differs, for the message |
| The cart's Server Actions: `changeQuantity`, `removeLine`, `emptyCart` | The stepper, Remove, Empty |

- **A line,** `CartLine`: the photo, the wine, the format, a `QuantityStepper`, the line's price
  (quantity times the format's price), and Remove.
- **The total** is the lines' sum, "Total 153,00 €", with "VAT included. The seller confirms prices
  and availability."
- **"Send on WhatsApp"** opens the message (see `patterns/cart.md`). A line whose wine or format is
  gone is left out, so the message names only what's offered.
- **The stepper and Remove** are the cart's Server Actions; the stepper's minus stops at 1, and Remove
  takes the line away.
- "Empty the cart" asks nothing: it's a form, and the cart is a few taps to rebuild.
- The title is "Cart · {seller}".

## States

| State | Shows |
|---|---|
| [Lines](https://claude.ai/artifact/ACp8zsHfLyQ9AFe7f12HUs#cart) | The lines, the total, Send, Empty |
| [Empty](https://claude.ai/artifact/ACp8zsHfLyQ9AFe7f12HUs#cart-empty) | `EmptyState`: "Your cart is empty", "Add wines from the catalogue.", with "See the wines" |
| [Some dropped](https://claude.ai/artifact/ACp8zsHfLyQ9AFe7f12HUs#cart-dropped) | A notice above the lines: "Some wines are no longer available and were removed from your cart.", until the next change to the cart |
| [No WhatsApp](https://claude.ai/artifact/ACp8zsHfLyQ9AFe7f12HUs#cart-no-whatsapp) | The seller has no cart: 404 |
| [One language](https://claude.ai/artifact/ACp8zsHfLyQ9AFe7f12HUs#cart-one-language) | No language switch; the page in the seller's language, whatever was asked |

## Text

| Key | English | Portuguese |
|---|---|---|
| `cartTitle` | Your cart | O seu carrinho |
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
