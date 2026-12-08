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
  N->>API: GET /cellar/sellers/quinta-x/wines?ids=..., the cart's wines, in the page's language
  N-->>B: the lines with their prices now, the total, Send on WhatsApp
  B->>W: wa.me/351912345678?text=the message
  W-->>B: the message ready to send, which the buyer can still edit
```

- **One cart per seller,** in a cookie, `lume_cart`, with `Path=/{address}`, so each seller's cart is
  its own and only its pages read it. It holds lines, a wine, an offer and a quantity, by id, nothing
  else, for 30 days from the last change. It's written compactly, to fit 50 lines in a browser's 4 KB:
  each id as its 16 bytes in base64url (22 characters), a line as `wine.offer.quantity`, lines joined
  by `~`, about 48 bytes a line. A value that can't be read is an empty cart. `HttpOnly`, `Secure`, `SameSite=Lax`.
- **Server Actions change it:** add, change a quantity, remove, empty. Each is a form, so it works
  without JavaScript, then refreshes the page; with JavaScript, without a reload.
- **Limits:** a quantity is 1 to 99; a cart holds 50 lines at most, what fits in the cookie with room
  to spare. A line is a wine in one format, so "50 different wines" in the buyer's words. Adding a format
  already in the cart adds to its quantity, up to 99.
- **The header's count is bottles and cases,** the sum of the quantities of the lines still offered:
  6 after adding 6 of a 750 ml.
- **The cart's wines are read afresh** on every page of the seller with something in the cart, in one
  call, `GET /cellar/sellers/{address}/wines?ids=`, with the cart's wine ids, at most 50. It answers the
  published ones, in the order asked, so prices are today's, and a wine no longer published, or a
  format no longer offered, is left out everywhere: the count, the lines, the total and the message.
- **Gone lines leave the cookie at the next change:** a page can't write a cookie while it renders,
  so the cookie keeps them until any of the cart's Server Actions, which writes it without them. Until
  then, the cart shows "Some wines are no longer available and were removed from your cart." above
  the lines; after that change, the note goes.
- **The cart shows prices and a total,** marked as including VAT and confirmed by the seller; the
  message doesn't carry them: the seller answers with theirs.
- **The message is in the seller's language,** the first of `SellerResponse.languages`, whatever the page's: it's
  written to the seller. When the two differ, the cart reads its wines a second time, in one more
  `?ids=` call, in the seller's language, so the wines' names and formats' labels are the seller's
  own:

  ```
  Olá Quinta X, gostaria de encomendar:
  - 6 x Quinta do Crasto Reserva 2019, 750 ml
  - 1 x Vallado Tinto 2020, Magnum, 1,5 l
  - 2 x Quinta do Vallado Tinto 2020, Caixa de 6 x 750 ml
  ```

  Each line is the quantity, the producer and name, the vintage when there is one, and the format: its
  label when there is one, then its size, and a format of several units as the wine's page names it,
  `caseOf`, "Caixa de 6 x 750 ml", in the seller's language. It's sent as
  `https://wa.me/{the seller's number, digits only}?text={the message, URL-encoded}`, opened in a new
  tab, or WhatsApp's app on a phone.
- **After sending,** the cart stays, since lume can't know the message was sent; "Empty the cart"
  clears it.
- **A seller with no WhatsApp contact** has no cart and no contact buttons: their catalogue is for
  browsing only. Console warns them of it (its Wines and Shared link pages).
