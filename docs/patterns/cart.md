# Cart

What a buyer picks on a seller's catalogue, each wine in a format with a quantity, sent to the seller
as a WhatsApp message. lume keeps nothing: the cart is in the buyer's browser, and the order is the
conversation that follows on WhatsApp.

```mermaid
sequenceDiagram
  autonumber
  actor B as Buyer
  participant N as lume-cellar
  participant API as lume-api
  participant W as WhatsApp
  B->>N: Add, 6 of the 750 ml, on a wine's page (a form)
  N->>N: Server Action: the line added to the seller's cart cookie
  N-->>B: the page again, "Added", the cart's count 6
  B->>N: GET /quinta-x/cart
  N->>API: each wine in the cart, in the page's language
  N-->>B: the lines with their prices now, the total, Send on WhatsApp
  B->>W: wa.me/351912345678?text=the message
  W-->>B: the message ready to send, which the buyer can still edit
```

- **One cart per seller,** in a cookie, `lume_cart`, with `Path=/{address}`, so each seller's cart is
  its own and only its pages read it. It holds lines, `{wine, offer, quantity}`, by id, nothing else,
  for 30 days from the last change. `HttpOnly`, `Secure`, `SameSite=Lax`.
- **Server Actions change it:** add, change a quantity, remove, empty. Each is a form, so it works
  without JavaScript, then refreshes the page; with JavaScript, without a reload.
- **Limits:** a quantity is 1 to 99; a cart holds 30 lines at most, so its message fits a WhatsApp
  link. Adding a format already in the cart adds to its quantity, up to 99.
- **The cart reads the wines afresh** each time it's shown, by their ids, so its prices are today's.
  A wine no longer published, or a format no longer offered, is dropped from the cart, with a note:
  "Some wines are no longer available and were removed from your cart."
- **The cart shows prices and a total,** marked as including VAT and confirmed by the seller; the
  message doesn't carry them: the seller answers with theirs.
- **The message is in the seller's language,** the first of `SellerResponse.languages`, whatever the page's: it's
  written to the seller. When the two differ, the cart reads its wines a second time in the seller's
  language, so the wines' names and formats' labels are the seller's own:

  ```
  Olá Quinta X, gostaria de encomendar:
  - 6 x Quinta do Crasto Reserva 2019, 750 ml
  - 1 x Vallado Tinto 2020, Magnum, 1,5 l
  ```

  Each line is the quantity, the producer and name, the vintage when there is one, and the format: its
  label when there is one, then its size, and "6 x 750 ml" for a format of several units. It's sent as
  `https://wa.me/{the seller's number, digits only}?text={the message, URL-encoded}`, opened in a new
  tab, or WhatsApp's app on a phone.
- **After sending,** the cart stays, since lume can't know the message was sent; "Empty the cart"
  clears it.
- **A seller with no WhatsApp contact** has no cart and no contact buttons: their catalogue is for
  browsing only. Console warns them of it (its Wines and Shared link pages).
