type SellerLanguage = "pt" | "en";

type Seller = {
  name: string;
  logoUrl: string | null;
  /** The seller's WhatsApp number, in international form; none means no contact and no cart. */
  whatsapp: string | null;
  /** The seller's languages, the main one first. */
  languages: SellerLanguage[];
};

function mainLanguageOf(seller: Seller): SellerLanguage {
  return seller.languages[0];
}

/** A page's language: the language asked when the seller has it, otherwise their main one. */
function pageLanguageOf(seller: Seller, asked: SellerLanguage): SellerLanguage {
  return seller.languages.includes(asked) ? asked : mainLanguageOf(seller);
}

/** A message to a WhatsApp number, opened in WhatsApp's app on a phone or its site otherwise. */
function whatsAppLink(number: string, message: string) {
  return `https://wa.me/${number.replace(/\D/g, "")}?text=${encodeURIComponent(message)}`;
}

export { mainLanguageOf, pageLanguageOf, type Seller, whatsAppLink };
