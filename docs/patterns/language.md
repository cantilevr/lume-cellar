# Language

lume-cellar is in Portuguese and English, its own words and the seller's. A seller writes in one or
both, `SellerResponse.languages`, the main one first; most write in Portuguese alone. A seller's pages
are only ever in the seller's languages.

| Moment | Language |
|---|---|
| `?lang=pt` or `?lang=en` in the address | That one, and it's kept in a cookie, `lume_lang`, for a year |
| A `lume_lang` cookie | That one |
| Otherwise | The first of `Accept-Language`'s languages, by its `q`, that's Portuguese or English in any region; otherwise Portuguese |

- **The API is asked in that language,** with `Accept-Language` set to it. It answers in that
  language when the seller has it, otherwise in the seller's main one, and says which with
  `Content-Language`. That is the page's language, lume's words and `<html lang>`, `pt-PT` or
  `en-GB`: a seller with one language has every page in it, whatever the buyer asked. A text missing
  in it falls back to the main language, then to any language it has.
- **`?lang=` for a language the seller doesn't have** redirects, 301, to the same address without it,
  and sets no cookie.
- **The switch,** in the header, is two links, `PT` and `EN`, to the same address with `?lang=`. It
  shows only when the seller has two languages, and only on a seller's pages: the not-found and error
  pages have none, and choose their language as the table says.
- **Pages vary by language,** so they answer `Vary: Accept-Language, Cookie`, and each language has
  its own address for search engines (see `search.md`).
- **next-intl** holds lume-cellar's own words, `src/i18n/messages/pt.json` and `en.json`, checked
  against each other by the type check, as Console's are.
- **Money** is in euros, through `Intl.NumberFormat`: "18,50 €" in Portuguese, "€18.50" in English.
  Prices include VAT, and say so once per page.
- **Sizes:** "750 ml", "1,5 l" in Portuguese, "1.5 l" in English.
- **Both cookies are needed for what the buyer asked,** the language and the cart, so they need no
  consent (doc-20).
