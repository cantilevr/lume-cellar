type SellerLanguage = "pt" | "en";

type Seller = {
  name: string;
  logoUrl: string | null;
  /** The seller's languages, the main one first. */
  languages: SellerLanguage[];
};

function mainLanguageOf(seller: Seller): SellerLanguage {
  return seller.languages[0];
}

export { mainLanguageOf, type Seller };
