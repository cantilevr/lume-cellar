import type { SellerResponse } from "@cantilevr/lume-api-client";

const noFilters = { producers: [], regions: [], grapes: [] };

function aSeller(seller: Partial<SellerResponse> = {}): SellerResponse {
  return {
    name: "Casa Ferreira",
    logoUrl: null,
    whatsapp: "+351912345678",
    languages: ["pt"],
    // The builders' default wine's.
    filters: { producers: ["Quinta do Crasto"], regions: ["Douro"], grapes: ["Touriga Nacional"] },
    ...seller,
  };
}

export { aSeller, noFilters };
