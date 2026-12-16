type SellerLanguage = "pt" | "en";

type Seller = {
  name: string;
  logoUrl: string | null;
  /** The seller's WhatsApp number, in international form; none means no contact and no cart. */
  whatsapp: string | null;
  /** The seller's languages, the main one first. */
  languages: SellerLanguage[];
  /** The values the seller's published wines have, as the API lists them: what the catalogue filters by. */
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
 * A path within the seller's pages, in the page's language: with `?lang=` when it isn't the seller's
 * main one, so the page it opens is in it too, with or without the cookie.
 */
function sellerPath(seller: Seller, language: SellerLanguage, path: string) {
  return language === mainLanguageOf(seller) ? path : `${path}?lang=${language}`;
}

/** A message to a WhatsApp number, opened in WhatsApp's app on a phone or its site otherwise. */
function whatsAppLink(number: string, message: string) {
  return `https://wa.me/${number.replace(/\D/g, "")}?text=${encodeURIComponent(message)}`;
}

export { mainLanguageOf, pageLanguageOf, type Seller, sellerPath, whatsAppLink };
