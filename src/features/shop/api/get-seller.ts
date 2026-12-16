import { getSeller as getSellerResponse, isRefusal } from "@cantilevr/lume-api-client";
import { cache } from "react";
import type { Seller } from "@/features/shop/model/seller";
import { uncached } from "@/platform/api/client";

/**
 * The seller at an address, read once per request and shared by `app/i18n.ts` and the shop's
 * layout; none when no seller has it, or the seller has Cellar off. Any other failure is thrown,
 * for the error page. Nothing in the answer is in a language, so it's asked in none. The address is
 * encoded, since Next.js decodes it: `..%2Fx` would otherwise call another of the API's paths.
 */
const getSeller = cache(async (address: string): Promise<Seller | undefined> => {
  try {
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
