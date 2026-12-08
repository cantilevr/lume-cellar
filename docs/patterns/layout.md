# Layout

How the code is laid out, and what a page is made of.

```
src/
  app/
    layout.tsx                the root: <html lang>, the fonts, the tokens, Sentry
    [address]/
      layout.tsx              loads the seller; the header: logo, name, the cart's count, the language switch when the seller has two languages; the footer
      page.tsx                the catalogue
      [wineId]/page.tsx       a wine
      cart/page.tsx           the cart
      not-found.tsx           "This catalogue doesn't exist"
    error.tsx                 the error page
    not-found.tsx             any other address
    robots.ts                 everything allowed
  api/                        one file per call to the API, on the server: get-seller.ts, list-wines.ts, get-wine.ts
  cart/                       the cart's cookie, its Server Actions and the WhatsApp message (see cart.md)
  i18n/                       next-intl's setup, the language's choice, the messages
  components/                 the parts pages are made of: SellerHeader, WineCard, WineFilters, OfferRow, CartLine...
  ui/                         shadcn's components and lume-cellar's own on them; the only place with HTML and classes
```

- A page, and a component in `components/`, are made only of `ui/`'s components, with no HTML
  elements and no `className`, as in Console; `ui/` takes every value from `lume-tokens`.
- What runs on the server is a Server Component by default; a component is a Client Component only
  for what needs the browser: the cart's quantity stepper, Copy, the language switch's menu.
- Each page works without JavaScript: links and forms, which JavaScript then makes quicker.
- Designed for phones first, since buyers arrive from a link on WhatsApp; desktops get the same
  pages, wider. Controls are 44px high on touch and 36px with a mouse, as in Console.
- The seller leads: their logo and name head every page. "Made with lume" sits in the footer, small,
  linking to lume's site once it exists.

| In `ui/` | For |
|---|---|
| `SiteHeader`, `SiteFooter` | The bar on every page: the seller's identity on the left, the cart and, when the seller has two languages, the language on the right; the footer with "Made with lume" |
| `CardGrid`, `ProductCard` | The catalogue's wines: a photo, a title, a line under it, a price |
| `FilterBar` | The filters as selects in a form, with Apply, which JavaScript applies on change |
| `Gallery` | A wine's photo, fitted whole, on a muted background, or a bottle when there's none |
| `FactList` | A wine's facts as terms and values |
| `QuantityStepper` | A number with minus and plus, inside a form |
| `PriceTag` | A price in euros, with "VAT included" under it where asked |
| `WhatsAppButton` | A link styled as a button, with WhatsApp's mark, opening `wa.me` |
| `EmptyState` | An icon, a title, a line and an action |
