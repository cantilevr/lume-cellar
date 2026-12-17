import { getSeller as getSellerResponse, isRefusal } from "@cantilevr/lume-api-client";
import { cache } from "react";
import type { Seller } from "@/features/shop/model/seller";
import { uncached } from "@/platform/api/client";

const getSeller = cache(async (address: string): Promise<Seller | undefined> => {
  try {
    // Next.js decodes the address: `..%2Fx` would otherwise call another of the API's paths.
    const { name, logoUrl, whatsapp, languages, filters } = await getSellerResponse(
      encodeURIComponent(address),
      uncached,
    );
    return { name, logoUrl, whatsapp, languages, filters };
  } catch (error) {
    if (isRefusal(error, "cellar.seller.not_found")) return undefined;
    throw error;
  }
});

export { getSeller };
