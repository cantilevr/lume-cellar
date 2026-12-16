type SellerLanguage = "pt" | "en";

type Seller = {
  name: string;
  logoUrl: string | null;
  /** The seller's WhatsApp number, in international form; none means no contact and no cart. */
  whatsapp: string | null;
  /** The seller's languages, the main one first. */
  languages: SellerLanguage[];
  /**
   * The values the seller's published wines have, as the API lists them: what the catalogue
   * filters by. A published wine always has a producer, so no producers means none is published.
   */
  filters: { producers: string[]; regions: string[]; grapes: string[] };
};

function mainLanguageOf(seller: Seller): SellerLanguage {
  return seller.languages[0];
}

/** A page's language: the language asked when the seller has it, otherwise their main one. */
function pageLanguageOf(seller: Seller, asked: SellerLanguage): SellerLanguage {
  return seller.languages.includes(asked) ? asked : mainLanguageOf(seller);
}

/**
 * The `?lang=` a seller's page carries: the page's language, when it isn't the seller's main one.
 */
function langParam(seller: Seller, language: SellerLanguage): SellerLanguage | undefined {
  return language === mainLanguageOf(seller) ? undefined : language;
}

/**
 * A path within the seller's pages, in the page's language: with `?lang=` when it isn't the seller's
 * main one, so the page it opens is in it too, with or without the cookie.
 */
function sellerPath(seller: Seller, language: SellerLanguage, path: string) {
  const lang = langParam(seller, language);
  return lang ? `${path}?lang=${lang}` : path;
}

/**
 * A seller's page's canonical address, and its alternates, for the page at `path`, with no query:
 * with two languages, the page's language's `?lang=` address, naming both languages' as `pt` and
 * `en`, and the plain one, which follows the buyer's cookie and browser, as `x-default`; with one,
 * the plain address alone. Next.js makes them absolute with the root layout's `metadataBase`.
 */
function alternatesOf(seller: Seller, language: SellerLanguage, path: string) {
  if (seller.languages.length === 1) return { canonical: path };
  return {
    canonical: `${path}?lang=${language}`,
    languages: { pt: `${path}?lang=pt`, en: `${path}?lang=en`, "x-default": path },
  };
}

/** A message to a WhatsApp number, opened in WhatsApp's app on a phone or its site otherwise. */
function whatsAppLink(number: string, message: string) {
  return `https://wa.me/${number.replace(/\D/g, "")}?text=${encodeURIComponent(message)}`;
}

export {
  alternatesOf,
  langParam,
  mainLanguageOf,
  pageLanguageOf,
  type Seller,
  sellerPath,
  whatsAppLink,
};
