# Layout

How the code is laid out, and what a page is made of.

```
src/
  proxy.ts                    Next.js's middleware: the CSP's nonce, the request's id and log line, the address's normal form, choosing a language (see language.md)
  instrumentation.ts          Sentry on the server; a failure's log line, and its event in Sentry
  app/                        the routes, each thin: it reads the address and renders a feature's component
    layout.tsx                the root: <html lang>, metadataBase from SITE_URL (see search.md), the fonts, the tokens, Sentry's settings for SentryInit, the error page's words through NextIntlClientProvider
    i18n.ts                   next-intl's request config: the page's language, and every feature's messages gathered (see language.md)
    %5Fhealth/route.ts        /_health, for the probes (see conventions.md, Running)
    %5Ffail/page.tsx          /_fail, a failure on purpose for the end-to-end tests, a 404 unless LUME_TEST_FAILURES is 1 (see testing.md)
    sitemap.xml/route.ts      the sitemap index, one entry per seller (see search.md)
    robots.ts                 allows everything, names the sitemap index
    [address]/
      not-found.tsx           "This catalogue doesn't exist": catches the notFound() of (shop)/layout.tsx below it
      sitemap.xml/route.ts    the seller's sitemap (see search.md)
      (shop)/
        layout.tsx            loads the seller, or notFound(); the cart's count, from cart; the header and the footer, from shop
        page.tsx              the catalogue
        opengraph-image.tsx   the catalogue's link preview, the seller's logo (see search.md)
        [wineId]/page.tsx     a wine
        [wineId]/opengraph-image.tsx  a wine's link preview, its photo or the seller's logo
        [wineId]/not-found.tsx  "This wine is no longer in the catalogue", inside the seller's header
        cart/page.tsx         the cart, or a redirect to the catalogue for a seller without WhatsApp
    error.tsx                 the error page
    global-error.tsx          the error page, when the root layout itself fails
    error-message.tsx         what both show, and the browser's error sent to Sentry
    not-found.tsx             any other address
  features/                   what a buyer does, one folder each
    shop/                     the seller: loading it, the header (logo, name, the cart's link and count, the language switch when the seller has two languages), the footer; the `wa.me` link, `whatsAppLink`, for the catalogue, a wine and the cart
    catalogue/                the catalogue, its filters, more wines as the buyer scrolls, the sitemaps; "Contact on WhatsApp"'s link, in contact.ts; the Server Action moreWines, in more-wines.ts; the place kept for a back, in components/place.ts
    wine/                     a wine's page and its not-found; a format's Add, AddToCart, given cart's addToCart by the route; "Ask on WhatsApp"'s link, in ask.ts; its link preview's description, in preview.ts
    cart/                     the cart's cookie, its lines read once per request (getCart, in cart.ts), its Server Actions (add-to-cart.ts, change-quantity.ts, remove-line.ts, empty-cart.ts, their arguments read in arguments.ts) and the WhatsApp message, in message.ts (see cart.md); a line's quantity, CartQuantity, and its Remove, CartRemove, and the cart's CartEmpty, given their actions by the route, and what a change holds, in components/cart-changes.tsx: Send waiting for it, and its failure (useCartChange)
  platform/                   what every feature uses
    api/                      the API client, configured with LUME_API_URL and its 10-second timeout, and the options every call takes but the sitemap index's, which keeps its own for an hour
    i18n/                     the language's choice, the address's header, the formats (money, sizes, alcohol), platform's own messages
    observability/            the log lines, the request's id, a failure a page shows without (reportFailure: its line and its event in Sentry), Sentry's settings, SentryInit and the browser's Sentry, loaded by it
    preview/                  a link preview's image: a photo or a logo fetched and drawn with sharp on the muted background, as a PNG (see search.md)
    security/                 the Content Security Policy and its nonce, for the proxy (see conventions.md)
  ui/                         shadcn's components and lume-cellar's own on them; the only place with HTML and classes
```

A feature holds what it needs, each part in a folder of its own when it has one:

| In a feature | Holds |
|---|---|
| `index.ts` | What `app/` and other features import from it; nothing else is imported from outside |
| `model/` | lume-cellar's own types for what the feature shows, and pure functions on them: `shop`'s `Seller`, `catalogue`'s `Wine`; `wine`'s `productOf`, the wine as schema.org's `Product`. The contract between `api/` and `components/`; it imports only models |
| `api/` | One file per call to the API, on the server, mapping its answer into the feature's model: `shop`'s `get-seller.ts`, `catalogue`'s `list-wines.ts`, `wine`'s `get-wine.ts`, `cart`'s `list-wines-by-ids.ts` |
| `components/` | Its components, made of `ui/`'s and its own, taking models, never the API's types: `SellerHeader`, `WineCard`, `WineFilters`, `OfferRow`, `CartLine`...; and the helpers its components use, which aren't components: `catalogue`'s `place.ts`, the place `MoreWines` keeps for a back; `wine`'s `offer-size.ts`, a format's size, which `OfferRow` and the link preview's description, at the feature's root, both write, and `cart`'s lines and message, through `wine`'s `index.ts`, in the language they're given |
| `messages/` | Its words, `pt.json` and `en.json`, exported by its `index.ts` for `app/i18n.ts`, under the feature's name (see language.md) |

- **Words in the seller's language,** where the page may be in the other one, such as a message to the
  seller on WhatsApp, are built at the feature's root, outside `components/`, from its `messages/`
  through next-intl's `createTranslator`: a component reads only the page's language, and imports no
  `messages/`. The page passes what's built to the component: `catalogue`'s `contact.ts`, `wine`'s
  `ask.ts`, `cart`'s `message.ts`, the order, which also uses `wine`'s `messages/`, through `wine`'s `index.ts`.

- **Where a 404 lands:** App Router catches a `notFound()` in the nearest `not-found.tsx` above the
  segment that threw it, and a layout's own segment is not above it. So the seller is loaded in
  `(shop)/layout.tsx`, a route group, and a missing seller lands in `[address]/not-found.tsx`; a missing
  wine, thrown by its page, lands in `[wineId]/not-found.tsx`, under the seller's header; any other
  address lands in `app/not-found.tsx`. A not-found page takes no params, so the wine's reads the
  seller's address, for "See the catalogue", from the proxy's `x-lume-address` header.
- **`<html lang>`** is the root layout's, which can't read `[address]`. The proxy passes the address,
  the path's first segment when, decoded, it's shaped as an address (the API's own pattern, from the
  client), in its normal form (see `search.md`), and the language asked (see `language.md`) in the
  request's headers, `x-lume-address` and `x-lume-language`, over any the request carried;
  `app/i18n.ts`, next-intl's request config, reads them, loads the seller through the same call the
  shop's layout makes, shared by React's `cache`, and picks the page's language, which the root layout
  sets. With no seller, or no answer, it's the language asked.
- **A layout reads no query and no path,** so the proxy passes the request's path and query too, as
  `x-lume-url`: the shop's layout reads `?lang=` from it, and redirects a language the seller hasn't
  to the same address without it (see `language.md`). The header's language switch doesn't: Next.js
  keeps the layout as the buyer moves between a seller's pages, so the request it was drawn for may
  be another page's; `LanguageChoice` reads the browser's address, with `usePathname` and
  `useSearchParams`, which the server renders too, so it works without JavaScript.
- **The header's count** is read by the shop's layout, through `cart`'s `index.ts` (`getCartCount`,
  none when the cart's wines can't be read), and passed to `shop`'s `SellerFrame` and `SellerHeader`
  as a prop, `cart`, its address and `count`, so `shop` never imports `cart`, which imports `shop`.
  The cart's lines are read through React's `cache`, keyed by the address, the wine ids and the
  language, so the cart's page shares the layout's call. For a seller without WhatsApp the layout
  reads nothing, and the header has no cart.
- A page, and a feature's component, are made of components, `ui/`'s, their feature's own and other
  features' exported ones, with no HTML elements and no `className` or `style`, as in Console (see
  `conventions.md`, Rules lint enforces). `ui/` takes every value from `lume-tokens`: its variables,
  set on `:root` outside Tailwind's layers, which Tailwind's utilities read; the breakpoints, from its
  Tailwind plugin, `@plugin "@cantilevr/lume-tokens/tailwind"` in `ui/index.css`, since Tailwind
  writes `md:` when it compiles and reads no variable there; and an image's `sizes`, from its
  TypeScript module, `(min-width: ${breakpoint.md})`. The root layout's `<html>` and `<body>` come
  from `ui/`'s `Document`.
- What runs on the server is a Server Component by default; a component is a Client Component only
  for what needs the browser: the error page, `SentryInit`, `QuantityStepper`, the cart's and a
  format's, `AddForm` and `wine`'s `AddToCart`, `ButtonForm`, `cart`'s `CartQuantity`, which
  renders `QuantityForm`, `cart`'s `CartRemove` and `CartEmpty`, `FilterBar`, `MoreWines`, `shop`'s
  `LanguageChoice`, the switch's links, and `WineCard`, which `MoreWines` renders too, with the
  messages it needs passed by `NextIntlClientProvider`.
- Pages need JavaScript for the filters, loading more and the cart; links, the language switch and
  reading work without it, as pages are rendered on the server. The error page and the not-found
  pages a page's `notFound()` leads to, the catalogue's and the wine's, need it to be read: Next.js
  answers a failure, or a `notFound()` thrown while rendering, with a bare document, and the browser
  draws the page (see `pages/not-found.md`).
- Designed for phones first, since buyers arrive from a link on WhatsApp; desktops get the same
  pages, wider. Controls are 44px high on touch and 36px with a mouse, as in Console: `ui/`'s
  controls take `--control-height`, which lume-tokens sets to 44px under `(pointer: coarse)`, with no
  JavaScript.
- The seller leads: their logo and name head every page. The footer is small: "Made with lume",
  linking to lume's site, `https://lumeserve.com/pt/` or `/en/`; "Privacy", linking to lume's privacy
  policy, `https://lumeserve.com/pt/privacy` or `/en/privacy`, each in the page's language; and the
  legal notice that alcohol isn't sold to minors.

| In `ui/` | For |
|---|---|
| `SiteHeader`, `SiteFooter` | The bar on every page: the seller's identity on the left, the cart and, when the seller has two languages, the language on the right; the footer with "Made with lume", "Privacy" and the notice on minors. The cart is a link to `/{address}/cart`, keeping `?lang=`, styled as an outline button, lucide's `ShoppingCart` alone on phones and "Cart" beside it from `md`, with a badge of the count, hidden from screen readers, "99+" above 99, and none at 0 or when it can't be read; its name says the count as the badge shows it, "Cart, 6", "Cart, 99+", so the visible text is in the name (WCAG 2.5.3), or "Cart" alone without one. There's none for a seller without WhatsApp |
| `LanguageSwitch` | The page's languages as plain links in a `<nav>`, `rel="nofollow"`, the page's own marked with `aria-current`, `--control-height` high: the header's `PT` and `EN` (see `language.md`) |
| `ShopPage` | A seller's page: the header, the page's own content in the column, Tailwind's own `max-w-6xl` as the design has it, not a lume-tokens value, and the footer at the bottom |
| `SellerMark` | The seller's logo, through `next/image`, or their initials without one, as Console's `initialsOf` makes them; drawn on the server, so it shows without JavaScript, which shadcn's `Avatar` needs |
| `PageIntro` | A page's title, with an action beside it, or under it on phones: the catalogue's `SellerIntro` |
| `LoadMore` | The end of a list that loads more as the buyer scrolls, centred under it: it watches its own place with an `IntersectionObserver`, 600px ahead of the screen, and shows a `Spinner` while loading, in a `status` region that's always there, so its label is heard, or a failed load's line, an `alert`, with "Try again", an outline `Button`, which keeps focus at the list's end as it goes; watching afresh for each cursor, so its first report says where the end is now, and staying once the list is whole, so focus on it isn't lost. A Client Component. The catalogue's `MoreWines` is made of it |
| `Spinner` | shadcn's spinner, lucide's `Loader2` turning, for the eye only (`aria-hidden`): what's loading is said beside it, as `LoadMore` does |
| `CardGrid`, `ProductCard` | A grid of cards, two a row on phones and four from `md`, each a link to what it shows: a photo, a line above the title and one under it, with no price; the photo fitted whole on a muted background, or lucide's `BottleWine` without one, loaded eagerly where asked. `WineCard`, in `catalogue`'s components, is made of it |
| `FilterBar` | Three filters as native selects in Next.js's `Form`, a GET, each "All" first and a value not among its options shown selected, sending the form on a change; "Clear filters" beside them, a ghost `ButtonLink`, where given. A Client Component, for the change; each select keeps its element, and focus, as the address changes |
| `BackLink` | A quiet link back, with an arrow, above a page's content: "All wines" |
| `ProductLayout` | A product's page: its `Gallery` above its parts on phones, beside them from `md`, five twelfths to seven, and an action under the parts, full width on phones |
| `ProductTitle` | A product's `<h1>`, with a line above it: the producer |
| `Gallery` | A wine's photo, fitted whole, on a muted background, or a bottle when there's none; square on phones, 3:4 from `md`, loaded first, at most 440px wide in the layout |
| `FactList` | A wine's facts as terms and values |
| `TextSection` | A titled paragraph, its line breaks kept: the tasting notes |
| `OfferList`, `OfferItem` | A product's offers under a title, each its size and price, with a line under them once: "Prices include VAT.", and a note under it where given, as a full cart's; an item's action, where given, under its size and price on phones and beside them from `md`. `OfferRow`, in `wine`'s components, is made of `OfferItem` |
| `DocumentLink` | A link to a document, with a file's icon, opening in a new tab: the technical sheet |
| `QuantityStepper` | A native number input, `name="quantity"`, 1 to 99, required, with minus and plus, buttons that change the number, never below 1 or above 99, the plus disabled at 99, inside a form. On the cart, minus and plus send `changeQuantity` at once (`onStep`), stepping from, and disabled by, the line's own quantity when what's typed isn't one (`stepFrom`), a number typed on Enter or on leaving the field, and the minus is disabled at 1 (`minusDisabledAtMin`) |
| `QuantityForm` | A form of a line's quantity's stepper, sent by its minus and plus, on Enter and on leaving it, and what the last change did on a row of its own under the line's controls, so it never moves them, in a polite `status` region that's always there, empty while a change is sent, so each failure is new text, and heard: a line's quantity on the cart, `cart`'s `CartQuantity`, its status `cartFailed` |
| `AddForm` | A form of a quantity's stepper and a button that adds it, full width on phones, disabled while the form is sent, and when it's told to, as a format a full cart doesn't hold, and what the last submit did beside it, in a polite `status` region that's always there, empty while the form is sent, so each submit's status is new text, and heard: a format's Add on a wine's page |
| `ButtonForm` | A form of one ghost button, with an icon before its label where given, small, or the box's width where asked, disabled while the form is sent, and what its last submit did under it, a small one's on a row of its own under its line's controls, as `QuantityForm`'s, so it never moves them, in a polite `status` region that's always there: the cart's Remove, with lucide's `Trash2`, and "Empty the cart", the summary's width, each its status `cartFailed` |
| `LineList`, `LineItem` | A list of lines in one bordered box: each a 64px photo fitted whole on a muted background, or lucide's `BottleWine` without one, and a title, both links to the same page, the photo's hidden from screen readers and out of the tab order, as the title says the same; a detail under the title, and the line's price beside it; its actions, where given, in a row under them, as the cart's stepper and Remove. The cart's `CartLine` is made of `LineItem` |
| `CartLayout` | The cart's lines, and their summary under them on phones, beside them from `md`, 20rem wide |
| `CartSummary` | A bordered box with a total, a line under it, and, under a divider, its action: the cart's "Total 153,00 €", "VAT included. The seller confirms prices and availability." and "Send on WhatsApp", with "Empty the cart" under it |
| `PriceTag` | A price in euros, with "VAT included" under it where asked |
| `WhatsAppButton` | A link styled as a button, with lucide's `MessageCircle`, opening `wa.me` in a new tab: an outline button, full width on phones, for a wine's "Ask on WhatsApp"; `primary`, the default button the box's width, for the cart's "Send on WhatsApp", `disabled` while a change to the cart is on its way: without its address, `role="link"` and `aria-disabled`, dimmed and taking no taps |
| `EmptyState` | An icon, a title, and a line and an action where given; a notice above it where given: the cart's when every line is gone |
| `Notice` | shadcn's `Alert`, with lucide's `CircleAlert` and a line: the cart's "Some wines are no longer available", above its lines or its empty state |
| `Message` | A message in place of a page's content, its title the page's heading, centred, with an icon, a line and an action where given: a wine's not-found, under the seller's header |
| `PageMessage` | A page that's only a `Message`, filling the screen: the not-found and error pages with no header |
| `PageHead` | A page's `<title>`, and `noindex` where asked, for a page that can't export metadata: the error page, a Client Component, and the not-found pages below the root, whose 404 Next.js already makes `noindex` |
| `StructuredData` | A page's schema.org data as JSON-LD, `<` escaped: a wine's `Product` (see `search.md`) |
| `Button` | shadcn's button, `--control-height` high |
| `NativeSelect` | shadcn's native select, `--control-height` high, native on phones, where Radix's `Select` isn't |
| `ButtonLink` | A link within the site, styled as an outline button, "See the catalogue", a ghost one, the filters' "Clear filters", or a primary one, the empty cart's "See the wines" |
| `Document` | `<html>` and `<body>`, with the tokens' and Tailwind's CSS, for the root layout |

## Text on every page

| Key | English | Portuguese |
|---|---|---|
| `cart` | Cart | Carrinho |
| `cartLink`, the cart's name with something in it, `{count}` as the badge shows it | Cart, {count} | Carrinho, {count} |
| `language`, the switch's label | Language | Idioma |
| `madeWith` | Made with lume | Feito com lume |
| `privacy` | Privacy | Privacidade |
| `minors` | Alcoholic drinks are not sold to anyone under 18. | Não é permitida a venda de bebidas alcoólicas a menores de 18 anos. |
| `decrease`, the stepper's minus | One less | Menos um |
| `increase`, the stepper's plus | One more | Mais um |
