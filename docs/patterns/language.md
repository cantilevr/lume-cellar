# Language

lume-cellar is in Portuguese and English, its own words and the seller's. A seller writes in one or
both, `SellerResponse.languages`, the main one first; most write in Portuguese alone. A seller's pages
are only ever in the seller's languages.

**The language asked** is the first of these:

| Moment | Language asked |
|---|---|
| `?lang=pt` or `?lang=en` in the address | That one. Another value is ignored, as if there were none |
| A `lume_lang` cookie | That one |
| Otherwise | The first of `Accept-Language`'s languages, by its `q`, that's Portuguese or English in any region; otherwise Portuguese |

**The page's language** is the language asked when the seller has it, otherwise the seller's main
one: a seller with one language has every page in it, whatever the buyer asked. lume-cellar works it
out itself, from `SellerResponse.languages`, rather than from the API's `Content-Language`, so the
root layout can set `<html lang>`, `pt-PT` or `en-GB` (see `layout.md`). Pages without a seller, the
not-found and error pages, are in the language asked.

- **The API is asked in the page's language,** with `Accept-Language` set to it, so it answers in it.
  A text missing in it falls back to the seller's main language, then to the seller's other one; a
  language the seller removed never shows. The seller's own call is asked in none: its answer holds
  nothing in a language, and decides the page's (see `rendering.md`). So is an action's
  `listWinesByIds`, which reads only ids and formats.
- **`?lang=` for a language the seller doesn't have** redirects, 307, to the same address without
  it, from the shop's layout. Not 301 or 308: browsers keep those, and the seller may add the language
  later.
- **The switch,** in the header, shows only when the seller has two languages, and only on a seller's
  pages. It's two links, `PT` and `EN`, `rel="nofollow"`, the page's language marked with
  `aria-current`, to the same address with `?lang=` and `choose=1`, keeping the rest of its query:
  the browser's address, which `LanguageChoice` reads (see `layout.md`).
  They're plain links, not Next.js's `Link`: a prefetch would follow one, and keep a language the
  buyer didn't choose, and a full load is what changes `<html lang>`. The proxy, seeing `choose=1`,
  sets `lume_lang` to that language for 6 months, and redirects, 307, to the address without
  `choose`. With no `?lang=`, or one naming neither language, it still drops `choose`, and sets no
  cookie. The cookie is `Path=/`, `Max-Age` 180 days, `HttpOnly`, as only the server reads it,
  `Secure` and `SameSite=Lax`, so it's sent when a buyer arrives from a link in WhatsApp. That's the
  only way the cookie is set: following a link with `?lang=`, shared or from a search engine, shows
  that language and keeps nothing, and a page never sets a cookie while it renders, which App Router
  doesn't allow.
- **Links inside a seller's pages carry `?lang=`** when the page isn't in the seller's main language,
  so a page reached from an English page is English too, for buyers without the cookie and for search
  engines. `shop`'s `sellerPath` adds it: a card's link to its wine, "All wines", a wine's
  not-found page's "See the catalogue", the header's cart, the empty cart's "See the wines", and a
  cart line's link to its wine.
- **Pages vary by language,** and each language has its own address for search engines (see
  `search.md`). They're never stored, `Cache-Control: private, no-store` (see `rendering.md`), so no
  cache can serve one language for another, and they send no `Vary` of their own: Next.js sets a
  page's `Vary` to its own headers, over any the proxy sets.
- **next-intl** holds lume-cellar's own words: `platform/i18n/messages/pt.json` and `en.json` for
  what no feature owns, such as "Page not found", and each feature's `messages/pt.json` and
  `en.json`, under the feature's name, `t("catalogue.filters")`. `app/i18n.ts`, next-intl's request
  config, gathers them through each feature's `index.ts`, as Console's does, and the type check
  refuses a key one language has and the other hasn't.
- **Money** is in euros, through `Intl.NumberFormat`: "18,50 €" in Portuguese, "€18.50" in English.
  Prices include VAT, and say so once per page that shows them: a wine's and the cart.
- **Sizes:** "750 ml", "1,5 l" in Portuguese, "1.5 l" in English.
- **Alcohol** comes in tenths of a percent, `135`, and shows through `Intl.NumberFormat` with one
  decimal at most: "13,5%" in Portuguese, "13.5%" in English, "14%" for `140`.
- **Both cookies are needed for what the buyer asked,** the language they chose and the cart, so they
  need no consent (doc-20): `lume_lang` for 6 months, `lume_cart` for 30 days.
