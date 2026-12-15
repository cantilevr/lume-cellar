import type { SellerResponse } from "@cantilevr/lume-api-client";

function aSeller(seller: Partial<SellerResponse> = {}): SellerResponse {
  return {
    name: "Casa Ferreira",
    logoUrl: null,
    whatsapp: "+351912345678",
    languages: ["pt"],
    filters: { producers: [], regions: [], grapes: [] },
    ...seller,
  };
}

export { aSeller };
