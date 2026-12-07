# Language

lume-cellar is in Portuguese and English, its own words and the seller's.

| Moment | Language |
|---|---|
| `?lang=pt` or `?lang=en` in the address | That one, and it's kept in a cookie, `lume_lang`, for a year |
| A `lume_lang` cookie | That one |
| Otherwise | The first of `Accept-Language`'s languages, by its `q`, that's Portuguese or English in any region; otherwise Portuguese |

- **The API is asked in that language,** with `Accept-Language` set to it, and answers the seller's
  texts in it, falling back to Portuguese, then to any language a text has. `<html lang>` follows the
  API's `Content-Language`, `pt-PT` or `en-GB`, so a page whose texts fell back still says its own
  language for lume's words.
- **The switch,** in the header, is two links, `PT` and `EN`, to the same address with `?lang=`.
- **Pages vary by language,** so they answer `Vary: Accept-Language, Cookie`, and each language has
  its own address for search engines (see `search.md`).
- **next-intl** holds lume-cellar's own words, `src/i18n/messages/pt.json` and `en.json`, checked
  against each other by the type check, as Console's are.
- **Money** is in euros, through `Intl.NumberFormat`: "18,50 €" in Portuguese, "€18.50" in English.
  Prices include VAT, and say so once per page.
- **Sizes:** "750 ml", "1,5 l" in Portuguese, "1.5 l" in English.
- **Both cookies are needed for what the buyer asked,** the language and the cart, so they need no
  consent (doc-20).
