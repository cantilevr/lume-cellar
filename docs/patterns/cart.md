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
  N->>API: Server Action addToCart: GET /cellar/sellers/quinta-x/wines?ids=..., the cart's wines and this one
  N->>N: the line added to the seller's cart cookie, gone lines left out
  N-->>B: the page again, "Added", the cart's count 6
  B->>N: GET /quinta-x/cart
  N->>API: GET /cellar/sellers/quinta-x/wines?ids=..., the cart's wines, in the page's language
  N-->>B: the lines with their prices now, the total, Send on WhatsApp
  B->>W: wa.me/351912345678?text=the message
  W-->>B: the message ready to send, which the buyer can still edit
```

- **One cart per seller,** in a cookie, `lume_cart`, with `Path=/{address}`, so each seller's cart is
  its own and only its pages read it. It holds lines, a wine by its id, a format by its size and
  units, and a quantity, nothing else, for 30 days from the last change. A format has no id: a wine's
  formats are told apart by their size and units, so a seller who changes a format's size drops it from
  buyers' carts rather than changing it under them. It's written compactly, so its 20 lines fit a
  browser's 4 KB with room to spare: the wine's id as its 16 bytes in base64url (22 characters), a line
  as `wine.ml.units.quantity`, lines joined by `~`, about 35 bytes a line. `HttpOnly`, `Secure`,
  `SameSite=Lax`.
- **The cookie is read strictly:** each line is its four fields; each wine's id decodes to 16 bytes,
  a UUID, in its one spelling, the 22nd character's 4 unused bits at zero; the millilitres and the
  units are whole numbers above zero, in digits with no leading zero, and safe integers; each
  quantity is a whole number from 1 to 99; there are 20 lines at most, counted before two lines for
  the same format are merged. A value that fails any of these is an empty cart, as a whole, and the
  next change overwrites it. Two lines for the same wine and format are one, their quantities
  summed, up to 99. The lines keep the cookie's order: the order they were added in.
- **Server Actions change it:** `addToCart`, `changeQuantity`, `removeLine`, `emptyCart`. Each is a
  form's action, so a submit made before the page hydrates is sent once it has; there's no redirect
  and no reload.
- **Each action but `emptyCart` reads the cart's wines first,** with the same `?ids=` call, and
  writes the cookie without the gone lines. Each loads the seller again too: for one the API no longer
  answers, as when its Cellar is off, or one with no WhatsApp contact, it changes nothing. `emptyCart`
  calls nothing: it only deletes that seller's own cookie, on its path, which renders the page
  again. An action's arguments come from the browser, so each is read as the cookie is:
  - `addToCart` reads the new wine's id with the cart's, so 21 at most, and adds only a published
    wine's format, one of its own; otherwise it does nothing, and renders the page again, with
    `next/cache`'s `refresh()`, so it shows the wine as it is now, without "Added": "Cart full" for
    a full cart, the formats without a gone one, or the wine's not-found page once it's
    unpublished. Adding a format already in the cart adds to its quantity, up to 99, and the line
    keeps its place; to a line already at 99 it does nothing, without "Added".
  - `changeQuantity` takes the quantity itself, 1 to 99, not one more or one less, and sets the
    line to it; the line keeps its place. For a line no longer in the cookie, as when another tab
    removed it, it does nothing, calling no wines: the line isn't added again. Whenever it does
    nothing, it renders the page again with `refresh()`, as `addToCart` does, so the cart shows the
    cookie as it is now: a line another tab removed leaves the page, and the stepper shows the
    line's own quantity.
  - `removeLine` takes the line away; the others keep their places. A line no longer offered is
    taken away with the gone ones. For a line no longer in the cookie, as when another tab removed
    it, it does nothing, calling no wines. Whenever it does nothing, it renders the page again with
    `refresh()`, as `changeQuantity` does, so a line another tab removed leaves the page. While it's
    sent, the line stays, its Remove disabled, until the page renders again without it.
- **When an action can't read the API,** whatever the failure, it changes nothing, and the format on
  a wine's page, or the control on the cart that sent it, a line's stepper or its Remove, each under
  itself, says "Couldn't update the cart. Try again." (`cartFailed`), until the next try. The action
  throws, so `onRequestError` logs it and Sentry has it, as `moreWines`'s; the form catches any
  failure of its action, one the server never answered too. `emptyCart` calls nothing, so it
  doesn't fail this way; when the server never answers, "Empty the cart" says `cartFailed` under
  itself, as Remove does.
- **Limits:** a quantity is 1 to 99; a cart holds 20 lines at most, counting only the lines still
  offered. A line is a wine in one format, so "20 different wines" in the buyer's words. The total
  quantity has no limit: the message's link grows with the lines and their names, not the quantities.
  A full cart's link stays near 5 KB with long Portuguese names; WhatsApp documents no limit, so the
  Cart milestone checks a link of about 8 KB on iOS, Android and WhatsApp Web. On a wine's page, a
  full cart disables Add on the formats not in it, and says so once, under the formats (`cartFull`);
  a format in it still adds. Once a line is no longer offered the cart has room again, and Add is
  enabled.
- **The header's count is bottles and cases,** the sum of the quantities of the lines still offered:
  6 after adding 6 of a 750 ml. Its badge shows the count, "99+" above 99, and none at 0.
- **The cart's wines are read afresh** on every page of the seller with something in the cart, in one
  call, `GET /cellar/sellers/{address}/wines?ids=`, with the cart's wine ids, each once, and
  `limit=50`, the API's own limit, so one page holds them all; `next` is ignored. It answers the
  published ones in the list's order (producer, region, vintage), not the order asked, so the cart
  orders its lines by the cookie's. Prices are today's, and a wine no longer published, or a format no
  longer offered (the wine no longer has that size and units), is left out everywhere: the count, the
  lines, the total and the message.
- **On the catalogue and a wine's page, that call is for the count, and on a wine's page for a full
  cart too** (`cart`'s `getFullCart`, the same cached call): when it fails, whatever the failure, the
  page shows without a count, and a wine's page with Add as for a cart with room, its action reading
  the API itself. The failure is logged by the layout, once, with the request's id, and sent to
  Sentry, as a preview's photo that can't be fetched is (`platform/observability/`'s
  `reportFailure`; see `conventions.md`). Only the cart's own page fails, as `rendering.md` says,
  when the API does: it shares the layout's call and throws its failure, so there the layout reports
  nothing, and `onRequestError` reports it once.
- **Gone lines leave the cookie at the next change:** a page can't write a cookie while it renders,
  so the cookie keeps them until a change to the cart, any of its Server Actions that changes it,
  which writes it without them; one that changes nothing, as an Add to a line at 99, leaves them,
  and the note stays. Until then, the cart shows "Some wines are no longer available and were
  removed from your cart." above the lines; after that change, the note goes. When every line is
  gone, the cart shows its empty state, the note above it, with no total and no Send.
- **The cart shows prices and a total,** marked as including VAT and confirmed by the seller; the
  message doesn't carry them: the seller answers with theirs.
- **The message is wholly in the seller's language,** the first of `SellerResponse.languages`,
  whatever the page's: it's written to the seller. When the two differ, the cart reads its wines a
  second time, in one more `?ids=` call, in the seller's language, so the wines' names are the
  seller's own, as "Ask on WhatsApp" reads its wine (see `pages/wine.md`):

  ```
  Olá Quinta X, gostaria de encomendar:
  - 6 x Quinta do Crasto Reserva 2019, 750 ml
  - 1 x Vallado Tinto 2020, 1,5 l
  - 2 x Quinta do Vallado Tinto 2020, Caixa de 6 x 750 ml
  ```

  Each line is the quantity, the producer and name, the vintage when there is one, and the format by
  its size, a format of several units as the wine's page names it, `caseOf`, "Caixa de 6 x 750 ml",
  in the seller's language. The name is `wine`'s `fullNameOf` and the size its `offerSizeOf`, given
  the seller's language. It's sent as
  `https://wa.me/{the seller's number, digits only}?text={the message, URL-encoded}`, opened in a new
  tab, or WhatsApp's app on a phone.
- **Send waits for a change to the cart:** its link is the message for the cart as last rendered,
  so from when a change starts, a line's `changeQuantity` or `removeLine`, or `emptyCart`, called
  on lume-cellar's server, until the page renders again with the cart it leaves, Send is disabled
  (`cart`'s `CartChanges`, an optimistic state every change holds). A tap on Send right after
  typing a quantity leaves the field, which sends the change, so it opens nothing; once the page
  renders again, Send opens the message with the new quantity.
- **After sending,** the cart stays, since lume can't know the message was sent; "Empty the cart"
  clears it.
- **A seller with no WhatsApp contact** has no cart and no contact buttons: their catalogue is for
  browsing only, and their cart's address redirects, 307, to the catalogue, keeping `?lang=`. Not a
  404: `[address]/not-found.tsx` would catch it, and say the catalogue doesn't exist. Console warns
  them of it (its Wines and Shared link pages).
