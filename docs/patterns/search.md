# Search and previews

A catalogue is public and meant to be found: search engines index it, and a link shared on WhatsApp
shows a preview.

- **Indexed:** `robots.txt` allows everything, and each page answers without `noindex`, except the
  cart, the error page and the not-found pages, which say `noindex`.
- **One address per page and language:** the canonical address is the lowercase address, for the
  seller's main language, with `?lang=` for the other: `cellar.lumeserve.com/quinta-x` and
  `.../quinta-x?lang=en`. A seller with two languages has each page name both as `hreflang`
  alternates, `pt` and `en`, and the plain one as `x-default`; a seller with one has neither. A filter or a
  cursor isn't part of the canonical address, so filtered views aren't indexed as pages of their own.
- **An address typed in another case,** `Quinta-X`, is redirected, 301, to its lowercase form.
- **A changed address:** the old one answers 404, as the API does; a seller who changes it shares the
  new link again (Console warns of it).

## Link previews

| Page | `og:title` | `og:description` | `og:image` |
|---|---|---|---|
| A catalogue | The seller's name | "Wines from {seller}", in the page's language | The seller's logo, or none |
| A wine | The producer, name and vintage | The cheapest price and its size, and the region | The wine's photo, or the seller's logo |

`og:type` is `website`, and `og:url` the canonical address. WhatsApp reads them from the HTML, which
is why pages are rendered on the server.

## Structured data

A wine's page carries schema.org `Product` as JSON-LD: its name, brand (the producer), image, and an
`Offer` per format, with `price`, `priceCurrency` `EUR` and `availability` `InStock`, since a
published wine is one the seller offers.
