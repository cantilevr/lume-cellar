import type { SellerResponse } from "@cantilevr/lume-api-client";

/** The filters of a seller with nothing published. */
const noFilters = { producers: [], regions: [], grapes: [] };

/** A seller with WhatsApp, in Portuguese, who has published the builders' default wine. */
function aSeller(seller: Partial<SellerResponse> = {}): SellerResponse {
  return {
    name: "Casa Ferreira",
    logoUrl: null,
    whatsapp: "+351912345678",
    languages: ["pt"],
    filters: { producers: ["Quinta do Crasto"], regions: ["Douro"], grapes: ["Touriga Nacional"] },
    ...seller,
  };
}

export { aSeller, noFilters };
