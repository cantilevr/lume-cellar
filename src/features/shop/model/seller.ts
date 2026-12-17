type SellerLanguage = "pt" | "en";

type Seller = {
  name: string;
  logoUrl: string | null;
  /** In international form; none means no contact and no cart. */
  whatsapp: string | null;
  /** The main one first. */
  languages: SellerLanguage[];
  /** A published wine always has a producer, so no producers means none is published. */
  filters: { producers: string[]; regions: string[]; grapes: string[] };
};

function mainLanguageOf(seller: Seller): SellerLanguage {
  return seller.languages[0];
}

function pageLanguageOf(seller: Seller, asked: SellerLanguage): SellerLanguage {
  return seller.languages.includes(asked) ? asked : mainLanguageOf(seller);
}

function langParam(seller: Seller, language: SellerLanguage): SellerLanguage | undefined {
  return language === mainLanguageOf(seller) ? undefined : language;
}

function sellerPath(seller: Seller, language: SellerLanguage, path: string) {
  const lang = langParam(seller, language);
  return lang ? `${path}?lang=${lang}` : path;
}

function alternatesOf(seller: Seller, language: SellerLanguage, path: string) {
  if (seller.languages.length === 1) return { canonical: path };
  return {
    canonical: `${path}?lang=${language}`,
    languages: { pt: `${path}?lang=pt`, en: `${path}?lang=en`, "x-default": path },
  };
}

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
