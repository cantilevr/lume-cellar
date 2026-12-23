import { alternatesOf, mainLanguageOf, type Seller } from "@/features/shop";

function sellerSitemap(siteUrl: string, address: string, seller: Seller, wineIds: string[]) {
  const paths = [`/${address}`, ...wineIds.map((id) => `/${address}/${id}`)];
  const entries = paths.map((path) => {
    const { canonical, languages = {} } = alternatesOf(seller, mainLanguageOf(seller), path);
    const links = Object.entries(languages).map(
      ([language, href]) =>
        `<xhtml:link rel="alternate" hreflang="${language}" href="${siteUrl}${href}"/>`,
    );
    return `<url><loc>${siteUrl}${canonical}</loc>${links.join("")}</url>`;
  });

  return xml(
    `<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9" xmlns:xhtml="http://www.w3.org/1999/xhtml">${entries.join("")}</urlset>`,
  );
}

function sitemapIndex(siteUrl: string, addresses: string[]) {
  const entries = addresses.map(
    (address) => `<sitemap><loc>${siteUrl}/${address}/sitemap.xml</loc></sitemap>`,
  );

  return xml(
    `<sitemapindex xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">${entries.join("")}</sitemapindex>`,
  );
}

function xml(body: string) {
  return `<?xml version="1.0" encoding="UTF-8"?>\n${body}\n`;
}

export { sellerSitemap, sitemapIndex };
