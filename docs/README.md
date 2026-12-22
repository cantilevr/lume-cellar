# lume-cellar docs

What concerns only lume-cellar. What concerns more than one repo is in `lume-backlog`; what Cellar
does, and in which order, is in its Cellar document. The API it reads is `lume-api`'s `cellar` module
(its public endpoints).

| Doc | Holds |
|---|---|
| [Conventions](conventions.md) | The tools, the rules lint enforces, when a comment is written, CI, Renovate, deploys and the security headers |
| Patterns, under `patterns/` | How every page behaves |
| Pages, under `pages/`, one file each | Its address, what it shows, the calls it makes, its states, its text in Portuguese and English, and, until its milestone lands, a link to its design in `lume-designs` |

## Patterns

| Pattern | Covers |
|---|---|
| [Layout](patterns/layout.md) | How the code is laid out, what a page is made of, the components |
| [Rendering](patterns/rendering.md) | Rendering on the server, calling the API, caching, failures |
| [Language](patterns/language.md) | Which language a page is in, the switch, formats |
| [Search and previews](patterns/search.md) | Indexing, the addresses' canonical forms, sitemaps, link previews, structured data |
| [Cart](patterns/cart.md) | What the cart holds, where, and the WhatsApp message |
| [Testing](patterns/testing.md) | What each kind of test owns |

## Pages

| Page | Address |
|---|---|
| [A seller's catalogue](pages/catalogue.md) | `/{address}` |
| [A wine](pages/wine.md) | `/{address}/{wineId}` |
| [The cart](pages/cart.md) | `/{address}/cart` |
| [Not found, and the error page](pages/not-found.md) | Any address that isn't a catalogue; a failure |

## Milestones

The Shared catalogue milestone builds everything here but the cart, which the Cart milestone adds:
`patterns/cart.md` and `pages/cart.md` whole; on a wine's page, the stepper, Add, "Added" and "Cart
full", and "Ask on WhatsApp" naming the wine in the seller's language; in the header, the cart's link
and count; `listWinesByIds` and the API's `?ids=`; the `lume_cart` cookie. Until then a wine's page
shows its formats with their prices and no Add, "Ask on WhatsApp" names the wine in the page's
language, and the header has no cart. The Cart milestone also removes the catalogue's support for
browsers without JavaScript: the filters' Apply, the "More wines" link and the later pages at
`?after=`. Until then they're there.

The designs of pages not built yet are in one place, built from `lume-designs`:
https://claude.ai/artifact/ACp8zsHfLyQ9AFe7f12HUs. A page doc links to each of its states, as
`#<state>`. Once the milestone that builds a page lands, its designs and the links to them are
deleted, and the page itself is the reference.
