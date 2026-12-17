import type { SellerResponse } from "@cantilevr/lume-api-client";

const noFilters = { producers: [], regions: [], grapes: [] };

/** Its filters are the builders' default wine's. */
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
