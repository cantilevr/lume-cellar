# Search and previews

A catalogue is public and meant to be found: search engines index it, and a link shared on WhatsApp
shows a preview.

- **Indexed:** `robots.txt` allows everything, and each page answers without `noindex`, except the
  cart, the error page and the not-found pages, which say `noindex`, and a catalogue's later pages
  (below).
- **One address per page and language:** each language has its own address, `?lang=pt` or
  `?lang=en`, which is that page's canonical address: `cellar.lumeserve.com/quinta-x?lang=pt` and
  `.../quinta-x?lang=en`. A seller with two languages has each page name both as `hreflang`
  alternates, `pt` and `en`, and the plain address, which follows the buyer's cookie and browser, as
  `x-default`. A seller with one language has no alternates, and its pages' canonical address is the
  plain one. A filter isn't part of the canonical address, so filtered views aren't indexed as pages
  of their own, and neither is a cursor, so a catalogue's later page names the first as canonical.
  The catalogue's and a wine's `generateMetadata` take them from `shop`'s `alternatesOf`, given the
  seller, the page's language and the page's path, never its query, with a wine's id as the API
  answers it; the root layout's `metadataBase`, `SITE_URL`, read on the server as it renders, makes
  them absolute.
- **A catalogue's later pages,** `?after=`, reached by the link without JavaScript (see
  `pages/catalogue.md`), say `noindex, follow`: search engines follow them to the wines, and don't
  index a page that changes as wines are published.
- **An address typed in another form,** in another case, percent-encoded or with spaces around it
  (`Quinta-X`, `quinta%2Dx`, `%20quinta-x`), is redirected by the proxy, 308, in one redirect, to its
  normal form: decoded, trimmed and in lowercase, `quinta-x`, keeping the rest of the path and the
  query. A first segment whose encoding isn't valid, `/%E0`, answers "Page not found" (see
  `pages/not-found.md`).
- **A changed address:** the old one answers 404, as the API does; a seller who changes it shares the
  new link again (Console warns of it).

## Sitemaps

- **Each seller has a sitemap,** `/{address}/sitemap.xml`, a Route Handler: the catalogue, and every
  published wine, read on the server by paging `GET /cellar/sellers/{address}/wines` 200 at a
  time, the API's largest limit, up to 50,000 addresses, the catalogue and 49,999 wines. With two
  languages, each entry is the `?lang=` address of the main language, with the page's alternates as
  `xhtml:link`s, `pt`, `en` and `x-default`, itself included, as the page names them (`alternatesOf`);
  with one, the plain address. It isn't cached, as pages aren't, and answers 404 when no seller has
  the address.
- **The sitemap index,** `/sitemap.xml`, a Route Handler named in `robots.txt`, is how search engines
  find each seller's sitemap: one entry per seller with a published wine, read on the server by paging
  `GET /cellar/sellers` 200 at a time until `next` is empty (a page can hold fewer, or none). It's
  cached for an hour, so crawlers don't page the API on every visit: each call is made with
  `next: { revalidate: 3600 }`, kept in Next.js's data cache on the pod's disk, lost on a restart. Not
  with the route's own `revalidate = 3600`, which would have Next.js render it at build, where the API
  can't be reached. An index holds 50,000 sitemaps: it lists the first 50,000 sellers, and splitting
  it past that isn't built.
- **Both, and `robots.ts`, render on request,** never at build (`connection()`, and `robots.ts`'s
  `dynamic = 'force-dynamic'`), so their addresses are absolute from `SITE_URL` as the server has it.

## Link previews

| Page | `og:title` | `og:description` | `og:image` |
|---|---|---|---|
| A catalogue | The seller's name | `ogCatalogue`, "Wines from {seller}", in the page's language | Its preview image, below, or none without a logo |
| A wine | The producer, name and vintage | `ogWine`, "{region} · From {price}, {size}", the cheapest format, the first of them on a tie; without a region, `ogWineNoRegion` | Its preview image, below, or none with neither a photo nor a logo |

- **`{size}`** is the format's size as its row on the wine's page writes it, a case named by its
  bottles ("750 ml", "Case of 6 x 750 ml"), without the seller's label.
- **A wine's preview image** is `opengraph-image.tsx` in its segment: a 1200 × 630 PNG of the
  wine's photo fitted whole and centred on a muted background, or of the seller's logo when there's
  no photo. A wine with neither has no `og:image`, as a catalogue without a logo hasn't. A photo can
  be 5 MB, more than WhatsApp shows, and `/_next/image` answers WebP, which not every app's preview
  reads. Its address is absolute, from `SITE_URL`, as `og:image` needs.
- **A catalogue's preview image** is the same, `opengraph-image.tsx` in `(shop)`: the seller's logo,
  fitted whole, 1200 × 630; a seller with no logo has no `og:image`.
- **Drawn with `sharp`,** in `platform/preview/`: the photo or logo, in any format, is read from
  `files.lumeserve.com`, uncached and given 10 seconds as an API call is, shrunk to fit 1200 × 630,
  and put on the muted background, written as a palette PNG, near 100 KB for a photo, under what
  chat apps take. Not Next.js's `ImageResponse`, which would decode the image a second time and write
  a full-colour PNG of 400 to 500 KB. `sharp` is a dependency of lume-cellar's own, at the version
  Next.js brings, and its `standalone` output carries it.
- **A photo that can't be fetched or read** draws the muted background alone, still answering 200,
  so it's an error line, `{ time, level: "error", id, error, image }`, with the request's id and the
  image's address, and an event in Sentry.
- **Where there's no image,** the page's `generateMetadata` sets `openGraph.images` to `[]`, which
  keeps its segment's `opengraph-image` out of the tags, and the image's own address answers 404, as
  it does for an address no seller has and a wine that isn't published. A page that answers 404 still
  names its segment's image, which answers 404 too: Next.js adds a segment's `opengraph-image` to its
  not-found page, which can't take it away, as any Next.js app's does. A dead link's preview then
  has no picture.
- Both are rendered on request, as pages are, since their calls aren't cached. Next.js writes
  `twitter:` tags from the same title, description and image.
- `og:type` is `website`, and `og:url` the canonical address. WhatsApp reads them from the HTML, which
  is why pages are rendered on the server.

| Key | English | Portuguese |
|---|---|---|
| `ogCatalogue` | Wines from {seller} | Vinhos de {seller} |
| `ogWine` | {region} · From {price}, {size} | {region} · Desde {price}, {size} |
| `ogWineNoRegion` | From {price}, {size} | Desde {price}, {size} |

## Structured data

A wine's page carries schema.org `Product` as JSON-LD, built by `wine`'s `productOf`, in its
`model/structured-data.ts`, and written by `ui/`'s `StructuredData`:

- **`name`:** the full name, the producer, name and vintage, as the title has it; **`brand`:** a
  `Brand` named after the producer.
- **`image`:** the wine's photo, its address on `files.lumeserve.com`; a wine without one has no
  `image`, not the seller's logo, which isn't the wine.
- **`offers`:** an `Offer` per format, with `price` in euros, VAT included (`"18.50"`), and
  `priceCurrency` `EUR`; the bottles in it as its `eligibleQuantity`, a `QuantitativeValue` in
  pieces (`H87`), and an `itemOffered`, a `Product` with the full name and their size as its
  `size`, a `QuantitativeValue` in millilitres (`MLT`). It has no `availability`: lume doesn't keep
  stock, and the seller confirms what's available on WhatsApp.
- **Written** as Next.js's JSON-LD guide says, a `<script type="application/ld+json">` in the page,
  `<` escaped as `\u003c`, so a name can't close the script. A data block isn't run, so it carries no
  nonce, and the Content Security Policy doesn't apply to it.
